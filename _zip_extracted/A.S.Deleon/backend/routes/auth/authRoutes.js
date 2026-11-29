import express from 'express';
import * as authController from '../../controllers/auth/authController.js';

const router = express.Router();

// POST /api/auth/signup
router.post('/signup', authController.signup);

// POST /api/auth/verify-otp
router.post('/verify-otp', authController.verifyOtp);

// POST /api/auth/login
router.post('/login', authController.login);

// POST /api/auth/logout
router.post('/logout', authController.logout);

// GET  /api/auth/me
router.get('/me', authController.me);

export default router;
