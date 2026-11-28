import express from 'express';
import {
    getAllOrders, getOrderById, createOrder, getCustomers,
    approveOrder, nextStatus,
    recordPayment, setLabor, setInstallDate,
    addItem, editItem, setItemPrice, deleteItem
} from '../../controllers/orderController.js';

const router = express.Router();

// fetch all customers for the order creation form
router.get('/customers',                 getCustomers);
// fetch all orders for the transaction list
router.get('/',                          getAllOrders);
// Route: fetch a single order's full details
router.get('/:id',                       getOrderById);
// Route: create a new order
router.post('/',                         createOrder);
// Route: approve an order
router.post('/:id/approve',              approveOrder);
// Route: advance an order to its next status step
router.post('/:id/next-status',          nextStatus);
// Route: set the installation date for a ready or completed order
router.post('/:id/install-date',         setInstallDate);
// Route: record a payment for an order
router.post('/:id/payment',              recordPayment);
// Route: set the labor percentage and recompute order totals
router.post('/:id/labor',                setLabor);
// Route: set the canvassed price on a measurement item
router.put('/:id/items/:item_id/price',  setItemPrice);



export default router;