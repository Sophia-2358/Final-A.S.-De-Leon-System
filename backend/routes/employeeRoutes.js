import express from 'express';
import {
    getMyToday,
    getAllEmployees,
    getEmployeeById,
    createEmployee,
    updateEmployee,
    deleteEmployee
} from '../controllers/employeeController.js';
import {
    setPin,
    verifyPin,
    pinStatus
} from '../controllers/pinController.js';
import { requireOwner, requireEmployee, requireAuth } from '../utils/authMiddleware.js';

const router = express.Router();

// NOTE: named routes must come before /:id

// Employee-only routes
router.get('/my-today',    requireEmployee, getMyToday);
router.get('/pin-status',  requireEmployee, pinStatus);
router.post('/set-pin',    requireEmployee, setPin);
router.post('/verify-pin', requireAuth,     verifyPin);

// Owner-only routes
router.get('/',       requireOwner, getAllEmployees);
router.get('/:id',    requireOwner, getEmployeeById);
router.post('/',      requireOwner, createEmployee);
router.put('/:id',    requireOwner, updateEmployee);
router.delete('/:id', requireOwner, deleteEmployee);

export default router;
