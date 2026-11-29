import bcrypt from 'bcryptjs';
import nodemailer from 'nodemailer';
import pool from '../../db.js';
import * as userModel from '../../models/auth/User.js';

// In-memory OTP store: { email -> { otp, expiresAt, userData } }
const otpStore = new Map();

function generateOtp() {
    return String(Math.floor(100000 + Math.random() * 900000));
}

async function sendOtpEmail(email, otp) {
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });
    await transporter.sendMail({
        from:    `"A.S. De Leon System" <${process.env.EMAIL_USER}>`,
        to:      email,
        subject: 'Your sign-up verification code',
        text:    `Your OTP is: ${otp}\n\nIt expires in 10 minutes.`
    });
}

// ==========================================
// SIGN UP  –  POST /api/auth/signup
// Body: { full_name, username, employee_code, position, email, password }
// ==========================================
export const signup = async (req, res) => {
    try {
        const { full_name, username, employee_code, position, email, password } = req.body;

        if (!full_name || !username || !employee_code || !password) {
            return res.status(400).json({ success: false, message: 'full_name, username, employee_code, and password are required.' });
        }
        if (password.length < 8) {
            return res.status(400).json({ success: false, message: 'Password must be at least 8 characters.' });
        }

        // Check uniqueness
        const byUsername = await userModel.findByUsername(username);
        if (byUsername.length > 0) {
            return res.status(400).json({ success: false, message: 'Username is already taken.' });
        }

        const [byCode] = await pool.query('SELECT id FROM users WHERE employee_code = ? LIMIT 1', [employee_code]);
        if (byCode.length > 0) {
            return res.status(400).json({ success: false, message: 'Employee code is already in use.' });
        }

        const password_hash = await bcrypt.hash(password, 10);

        // If email provided, send OTP first
        if (email && email.trim()) {
            const otp = generateOtp();
            const expiresAt = Date.now() + 10 * 60 * 1000;
            otpStore.set(email.trim(), {
                otp,
                expiresAt,
                userData: {
                    full_name, username, employee_code,
                    position:  position ?? null,
                    email:     email.trim(),
                    password_hash
                }
            });
            await sendOtpEmail(email.trim(), otp);
            return res.status(200).json({ success: true, message: 'OTP sent to your email. Enter it to complete sign-up.' });
        }

        // No email: create account immediately
        await pool.query(
            `INSERT INTO users (role, full_name, username, employee_code, position, email, password_hash, status)
             VALUES ('employee', ?, ?, ?, ?, NULL, ?, 'active')`,
            [full_name, username, employee_code, position ?? null, password_hash]
        );
        return res.status(201).json({ success: true, message: 'Account created.' });

    } catch (error) {
        console.error('Signup Error:', error);
        return res.status(500).json({ success: false, message: 'Could not create account.' });
    }
};

// ==========================================
// VERIFY OTP  –  POST /api/auth/verify-otp
// Body: { email, otp }
// ==========================================
export const verifyOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;
        if (!email || !otp) {
            return res.status(400).json({ success: false, message: 'email and otp are required.' });
        }

        const entry = otpStore.get(email);
        if (!entry) {
            return res.status(400).json({ success: false, message: 'No pending sign-up for this email.' });
        }
        if (Date.now() > entry.expiresAt) {
            otpStore.delete(email);
            return res.status(400).json({ success: false, message: 'OTP has expired. Please sign up again.' });
        }
        if (entry.otp !== String(otp).trim()) {
            return res.status(400).json({ success: false, message: 'Incorrect OTP.' });
        }

        const { userData } = entry;
        otpStore.delete(email);

        await pool.query(
            `INSERT INTO users (role, full_name, username, employee_code, position, email, password_hash, status)
             VALUES ('employee', ?, ?, ?, ?, ?, ?, 'active')`,
            [userData.full_name, userData.username, userData.employee_code, userData.position, userData.email, userData.password_hash]
        );

        return res.status(201).json({ success: true, message: 'Account verified and created.' });

    } catch (error) {
        console.error('Verify OTP Error:', error);
        return res.status(500).json({ success: false, message: 'Could not verify OTP.' });
    }
};

// ==========================================
// LOGIN  –  POST /api/auth/login
// Body: { username, password }
// ==========================================
export const login = async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) {
            return res.status(400).json({ success: false, message: 'username and password are required.' });
        }

        const rows = await userModel.findByUsername(username.trim());
        const user = rows[0];

        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid username or password.' });
        }

        // Check if account is locked
        if (user.locked_until && new Date(user.locked_until) > new Date()) {
            const unlockTime = new Date(user.locked_until).toLocaleTimeString()
            return res.status(403).json({ success: false, message: `Account is locked. Try again after ${unlockTime}.` });
        }

        if (user.status !== 'active') {
            return res.status(403).json({ success: false, message: 'Your account is suspended.' });
        }

        const match = await bcrypt.compare(password, user.password_hash);
        if (!match) {
            // Increment failed attempts; lock after 5
            await userModel.incrementFailedAttempts(user.id);
            const newAttempts = user.failed_attempts + 1;
            if (newAttempts >= 5) {
                const lockUntil = new Date(Date.now() + 15 * 60 * 1000); // 15 min
                await userModel.lockUntil(user.id, lockUntil);
                return res.status(403).json({ success: false, message: 'Too many failed attempts. Account locked for 15 minutes.' });
            }
            return res.status(401).json({ success: false, message: 'Invalid username or password.' });
        }

        // Successful login — reset failed attempts
        await userModel.resetFailedAttempts(user.id);

        req.session.user = {
            id:            user.id,
            role:          user.role,
            full_name:     user.full_name,
            username:      user.username,
            employee_code: user.employee_code,
            position:      user.position,
            email:         user.email
        };

        return res.status(200).json({ success: true, user: req.session.user });

    } catch (error) {
        console.error('Login Error:', error);
        return res.status(500).json({ success: false, message: 'Could not log in.' });
    }
};

// ==========================================
// LOGOUT  –  POST /api/auth/logout
// ==========================================
export const logout = async (req, res) => {
    req.session.destroy(() => {
        res.clearCookie('connect.sid');
        return res.status(200).json({ success: true, message: 'Logged out.' });
    });
};

// ==========================================
// ME  –  GET /api/auth/me
// ==========================================
export const me = async (req, res) => {
    if (!req.session || !req.session.user) {
        return res.status(401).json({ success: false, message: 'Not logged in.' });
    }
    return res.status(200).json({ success: true, user: req.session.user });
};
