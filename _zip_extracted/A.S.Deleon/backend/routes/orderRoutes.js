// WBS 1.1.1 - Implement transaction list and status display
// WBS 1.1.2 - Implement transaction details and progress tracking
// WBS 1.1.3 - Implement order status update
// WBS 1.1.4 - Implement payment recording
// WBS 1.1.5 - Implement payment status and balance computation
// WBS 1.1.6 - Implement product measurement details

import express from 'express';
import {
    getAllOrders, getOrderById, createOrder, getCustomers,
    approveOrder, nextStatus,
    recordPayment, setLabor, setInstallDate,
    addItem, editItem, setItemPrice, deleteItem
} from '../controllers/orderController.js';

const router = express.Router();

// WBS 1.1.1 - Route: fetch all customers for the order creation form
router.get('/customers',                 getCustomers);

// WBS 1.1.1 - Route: fetch all orders for the transaction list
router.get('/',                          getAllOrders);

// WBS 1.1.2 - Route: fetch a single order's full details
router.get('/:id',                       getOrderById);

// WBS 1.1.1 - Route: create a new order
router.post('/',                         createOrder);

// WBS 1.1.3 - Route: approve an order
router.post('/:id/approve',              approveOrder);

// WBS 1.1.3 - Route: advance an order to its next status step
router.post('/:id/next-status',          nextStatus);

// WBS 1.1.4 - Route: record a payment for an order
router.post('/:id/payment',              recordPayment);

// WBS 1.1.5 - Route: set the labor percentage and recompute order totals
router.post('/:id/labor',                setLabor);

// WBS 1.1.3 - Route: set the installation date for a ready or completed order
router.post('/:id/install-date',         setInstallDate);

// WBS 1.1.6 - Route: add a measurement item to an order
router.post('/:id/items',                addItem);

// WBS 1.1.6 - Route: edit an existing measurement item
router.put('/:id/items/:item_id',        editItem);

// WBS 1.1.5 - Route: set the canvassed price on a measurement item
router.put('/:id/items/:item_id/price',  setItemPrice);

// WBS 1.1.6 - Route: delete a measurement item from an order
router.delete('/:id/items/:item_id',     deleteItem);

export default router;
