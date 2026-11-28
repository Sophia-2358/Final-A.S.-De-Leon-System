import * as orderModel from '../../models/Order.js';
import pool from '../../db.js';

const fail = (status, message) => Object.assign(new Error(message), { status });
// Ordered list of status steps used for progress tracking
const ORDER_STEPS = [
    'for_approval','approved','measuring','canvassing',
    'for_payment_materials','fabrication','quality_check','ready','completed'
];
export const fetchAllOrders = async () => await orderModel.fetchAll();

// ==========================================
// CREATE ORDER
// ==========================================
// Validate inputs and insert a new order into the database
export const createOrder = async (data) => {
    const { customer_name, product, order_date, contact_no, site_address, message } = data;

    if (!customer_name || !customer_name.trim()) throw fail(400, 'Please enter a customer name.');
    if (!product)                                throw fail(400, 'Please select a product.');
    if (!order_date)                             throw fail(400, 'Please enter the order date.');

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


