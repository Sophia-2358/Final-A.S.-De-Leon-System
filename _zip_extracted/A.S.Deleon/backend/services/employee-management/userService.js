import * as userModel from '../../models/auth/User.js';
import bcrypt from 'bcryptjs';

// ==========================================
// FETCH ALL EMPLOYEES
// ==========================================
export const fetchAllEmployees = async () => {
    return await userModel.fetchAll();
};

// ==========================================
// FETCH ONE EMPLOYEE BY ID
// ==========================================
export const fetchEmployeeById = async (id) => {
    const rows = await userModel.findById(id);
    if (rows.length === 0) throw new Error('Employee not found.');
    return rows[0];
};

// ==========================================
// CREATE EMPLOYEE
// ==========================================
export const createEmployee = async (data) => {
    const { full_name, username, employee_code, position, email, password } = data;

    if (!full_name || !username || !employee_code || !password) {
        throw new Error('full_name, username, employee_code, and password are required.');
    }
    if (password.length < 8) {
        throw new Error('Password must be at least 8 characters.');
    }

    const existingUsername = await userModel.findByUsername(username);
    if (existingUsername.length > 0) throw new Error('Username is already taken.');

    const existingCode = await userModel.findByEmployeeCode(employee_code);
    if (existingCode.length > 0) throw new Error('Employee code is already in use.');

    const password_hash = await bcrypt.hash(password, 10);

    return await userModel.insert({
        full_name,
        username,
        employee_code,
        position: position ?? null,
        email:    email    ?? null,
        password_hash
    });
};

// ==========================================
// UPDATE EMPLOYEE
// ==========================================
export const updateEmployee = async (id, data) => {
    const { full_name, username, employee_code, position, email, status } = data;

    if (!full_name || !username || !employee_code || !status) {
        throw new Error('full_name, username, employee_code, and status are required.');
    }
    if (!['active', 'suspended'].includes(status)) {
        throw new Error('Status must be active or suspended.');
    }

    const existing = await userModel.findById(id);
    if (existing.length === 0) throw new Error('Employee not found.');

    // Check uniqueness (excluding the current employee)
    const byUsername = await userModel.findByUsername(username);
    if (byUsername.length > 0 && byUsername[0].id !== id) throw new Error('Username is already taken.');

    const byCode = await userModel.findByEmployeeCode(employee_code);
    if (byCode.length > 0 && byCode[0].id !== id) throw new Error('Employee code is already in use.');

    return await userModel.update({
        id, full_name, username, employee_code,
        position: position ?? null,
        email:    email    ?? null,
        status
    });
};

// ==========================================
// DELETE EMPLOYEE
// ==========================================
export const deleteEmployee = async (id) => {
    const existing = await userModel.findById(id);
    if (existing.length === 0) throw new Error('Employee not found.');
    return await userModel.remove(id);
};
