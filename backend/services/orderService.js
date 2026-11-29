import * as orderModel from '../models/Order.js';
import * as itemModel  from '../models/OrderItem.js';
import pool from '../db.js';

const fail = (status, message) => Object.assign(new Error(message), { status });

// ==========================================
// VALIDATION HELPERS
// ==========================================

// Name: at least two words, each starting with a capital letter, letters/spaces/hyphens/periods only
function validateName(name) {
    if (!name || !name.trim()) return 'Please enter a customer name.';
    const trimmed = name.trim();
    // Must have at least two words (first name + last name)
    const words = trimmed.split(/\s+/).filter(Boolean);
    if (words.length < 2) return 'Please enter both first and last name.';
    // Each word must start with a capital letter
    for (const word of words) {
        if (!/^[A-ZÁÉÍÓÚÑ]/.test(word)) return 'Each name must start with a capital letter.';
        if (!/^[A-Za-záéíóúñÁÉÍÓÚÑ'\-\.]+$/.test(word)) return 'Name must contain letters only.';
    }
    return null;
}

// Contact: optional, but if provided must be exactly 11 digits starting with 09
function validateContact(contact) {
    if (!contact || !contact.trim()) return null; // optional
    const val = contact.trim();
    if (!/^\d+$/.test(val)) return 'Contact number must contain digits only.';
    if (val.length !== 11)  return 'Contact number must be exactly 11 digits.';
    if (!val.startsWith('09')) return 'Contact number must start with 09.';
    return null;
}
// Ordered list of status steps used for progress tracking
const ORDER_STEPS = [
    'for_approval','approved','measuring','canvassing',
    'for_payment_materials','fabrication','quality_check','ready','completed'
];
//Maximum number of active orders allowed at one time
const CAPACITY_LIMIT = 10;

export const fetchAllOrders = async () => await orderModel.fetchAll();

// ==========================================
// CREATE ORDER
// ==========================================
// Validate inputs and insert a new order into the database
export const createOrder = async (data) => {
    const { customer_name, product, order_date, contact_no, site_address, message } = data;

    // Validate name: at least two words, each starting with a capital letter
    const nameErr = validateName(customer_name);
    if (nameErr) throw fail(400, nameErr);

    // Validate product selection
    if (!product) throw fail(400, 'Please select a product.');

    // Validate order date
    if (!order_date) throw fail(400, 'Please enter the order date.');

    // Validate contact number if provided
    const contactErr = validateContact(contact_no);
    if (contactErr) throw fail(400, contactErr);

    const [rows] = await pool.query(`SELECT COUNT(*) AS cnt FROM orders`);
    const orderNo = `ORD-${String(Number(rows[0].cnt) + 1).padStart(4, '0')}`;

    const insertId = await orderModel.insertDirect({
        order_no:      orderNo,
        customer_name: customer_name.trim(),
        product:       product,
        order_date:    order_date,
        contact_no:    contact_no   ?? null,
        site_address:  site_address ?? null,
        message:       message      ?? null
    });
    return { id: insertId, order_no: orderNo };
};
// ==========================================
// FETCH ONE ORDER
// ==========================================
// WBS 1.1.2 - Retrieve a single order with its items, payments, and active order count
export const fetchOrderById = async (id) => {
    const order = await orderModel.findById(id);
    if (!order) throw fail(404, 'Order not found.');
    const items    = await itemModel.fetchByOrderId(id);
    const [payments] = await pool.query(
        `SELECT * FROM order_payments WHERE order_id = ? ORDER BY recorded_at ASC`, [id]
    );
    const activeCount = await orderModel.countActive();
    return { ...order, items, payments, active_count: activeCount, capacity_limit: CAPACITY_LIMIT };
};

// ==========================================
// APPROVE / DECLINE
// ==========================================
// Approve an order, enforce capacity limit, and seed the first measurement item
export const approveOrder = async (id) => {
    const order = await orderModel.findById(id);
    if (!order) throw fail(404, 'Order not found.');
    if (order.status !== 'for_approval') throw fail(400, 'Only orders awaiting approval can be approved.');
    const active = await orderModel.countActive();
    if (active >= CAPACITY_LIMIT) throw fail(400, 'Capacity limit reached. Cannot approve more orders.');
    await orderModel.updateStatus(id, 'approved');

    // Auto-insert the order's product as the first measurement item
    if (order.product) {
        await itemModel.insert({
            order_id: id,
            product:  order.product,
            width:    0,
            height:   0,
            unit:     'ft',
            quantity: 1,
            material: null,
            notes:    null,
            price:    0
        });
    }
};

// ==========================================
// UPDATE STATUS (advance to next step)
// ==========================================
// Advance the order through workflow steps, enforcing stage-specific business rules
export const updateOrderStatus = async (id) => {
    const order = await orderModel.findById(id);
    if (!order) throw fail(404, 'Order not found.');
    const idx = ORDER_STEPS.indexOf(order.status);
    if (idx === -1 || order.status === 'completed') throw fail(400, 'This order cannot be advanced further.');
    if (order.status === 'for_approval') throw fail(400, 'Approve or decline the order first.');
    // Before moving from canvassing to for_payment_materials, all items must have a price
    if (order.status === 'canvassing') {
        const items = await itemModel.fetchByOrderId(id);
        if (items.length === 0) throw fail(400, 'Add at least one item before proceeding.');
        const unpriced = items.filter(i => Number(i.price) <= 0);
        if (unpriced.length > 0) throw fail(400, 'All items must have a price before proceeding.');
    }
    // Before moving from for_payment_materials, labor % must be set and materials must be paid
    if (order.status === 'for_payment_materials') {
        if (!order.labor_percentage) throw fail(400, 'Set the labor percentage before proceeding.');
        if (Number(order.amount_paid) < Number(order.material_total)) {
            throw fail(400, 'Materials must be fully paid before proceeding to fabrication.');
        }
    }
    // Before completing, the full total (materials + labor) must be paid
    if (order.status === 'ready') {
        if (Number(order.amount_paid) < Number(order.total_amount)) {
            throw fail(400, 'The remaining balance must be fully paid before completing the order.');
        }
    }
    const next = ORDER_STEPS[idx + 1];
    await orderModel.updateStatus(id, next);
    return next;
};

// ==========================================
// RECORD PAYMENT
// ==========================================
// Validate and record a payment, enforcing balance limits
export const recordPayment = async (id, amount) => {
    const order = await orderModel.findById(id);
    if (!order) throw fail(404, 'Order not found.');
    if (['for_approval','declined'].includes(order.status)) throw fail(400, 'Cannot record payment for this order.');
    const amt = Number(amount);
    if (!amt || amt <= 0) throw fail(400, 'Amount must be greater than 0.');
    const balance = Number(order.total_amount) - Number(order.amount_paid);
    if (amt > balance) throw fail(400, `Amount exceeds the balance of ₱${balance.toFixed(2)}.`);
    await orderModel.recordPayment(id, amt);
};

// Set the installation date for an order that is ready or completed
export const setInstallDate = async (id, install_date) => {
    const order = await orderModel.findById(id);
    if (!order) throw fail(404, 'Order not found.');
    if (!['ready','completed'].includes(order.status))
        throw fail(400, 'Installation date can only be set when the order is ready for installation.');
    if (!install_date) throw fail(400, 'Please provide a valid date.');
    await pool.query(`UPDATE orders SET install_date = ? WHERE id = ?`, [install_date, id]);
};

// Validate and persist the labor percentage for an order
export const setLabor = async (id, percentage) => {
    const order = await orderModel.findById(id);
    if (!order) throw fail(404, 'Order not found.');
    if (!['canvassing','for_payment_materials'].includes(order.status)) {
        throw fail(400, 'Labor can only be set during canvassing or payment stage.');
    }
    const pct = Number(percentage);
    if (isNaN(pct) || pct < 0 || pct > 100) throw fail(400, 'Labor percentage must be between 0 and 100.');
    await orderModel.setLaborPercentage(id, pct);
};

// ==========================================
// ADD ITEM (measuring stage — no price yet)
// ==========================================
// Validate and insert a new measurement item for the order
export const addItem = async (order_id, data) => {
    const order = await orderModel.findById(order_id);
    if (!order) throw fail(404, 'Order not found.');
    if (!['approved','measuring','canvassing'].includes(order.status))
        throw fail(400, 'Items can only be added during measuring or canvassing.');
    const { product, width, height, unit, quantity, material, color, notes } = data;
    if (!product || !width || !height) throw fail(400, 'product, width, and height are required.');
    if (Number(width) <= 0 || Number(height) <= 0) throw fail(400, 'Width and height must be greater than 0.');
    if (Number(quantity) <= 0) throw fail(400, 'Quantity must be greater than 0.');
    const insertId = await itemModel.insert({
        order_id, product, width, height, unit, quantity, material, color, notes,
        price: 0  // price starts at 0, set during canvassing
    });
    await orderModel.recalcTotals(order_id);
    return insertId;
};

// ==========================================
// EDIT ITEM (dimensions/details)
// ==========================================
// Validate and update an existing measurement item's details
export const editItem = async (item_id, order_id, data) => {
    const order = await orderModel.findById(order_id);
    if (!order) throw fail(404, 'Order not found.');
    if (!['approved','measuring','canvassing'].includes(order.status))
        throw fail(400, 'Items can only be edited during measuring or canvassing.');
    const { product, width, height, unit, quantity, material, color, notes, price } = data;
    if (!product || !width || !height) throw fail(400, 'product, width, and height are required.');
    if (Number(width) <= 0 || Number(height) <= 0) throw fail(400, 'Width and height must be greater than 0.');
    if (Number(quantity) <= 0) throw fail(400, 'Quantity must be greater than 0.');
    await itemModel.update({
        id: item_id, product, width, height, unit, quantity,
        material, color, notes,
        price: price ?? 0
    });
    await orderModel.recalcTotals(order_id);
};

// ==========================================
// SET ITEM PRICE (canvassing stage)
// ==========================================
// Set the canvassed price on an item and recalculate the order material total
export const setItemPrice = async (item_id, order_id, price) => {
    const order = await orderModel.findById(order_id);
    if (!order) throw fail(404, 'Order not found.');
    if (!['canvassing','for_payment_materials'].includes(order.status))
        throw fail(400, 'Prices can only be set during canvassing.');
    const p = Number(price);
    if (isNaN(p) || p < 0) throw fail(400, 'Price must be 0 or greater.');
    await itemModel.updatePrice(item_id, p);
    await orderModel.recalcTotals(order_id);
};

// ==========================================
// DELETE ITEM
// ==========================================
// Remove a measurement item from the order and recalculate totals
export const deleteItem = async (item_id, order_id) => {
    const order = await orderModel.findById(order_id);
    if (!order) throw fail(404, 'Order not found.');
    if (!['approved','measuring','canvassing'].includes(order.status))
        throw fail(400, 'Items can only be deleted during measuring or canvassing.');
    await itemModel.remove(item_id);
    await orderModel.recalcTotals(order_id);
};




