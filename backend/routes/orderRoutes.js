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

export default router;