import pool from '../../db.js';

// Retrieve all employees
export const fetchAll = async () => {
    const [rows] = await pool.query(
        `SELECT id, role, full_name, username, employee_code, position, email, status
         FROM users
         WHERE role = 'employee'
         ORDER BY full_name ASC`
    );
    return rows;
};

// Retrieve one user by ID
export const findById = async (id) => {
    const [rows] = await pool.query(
        `SELECT id, role, full_name, username, employee_code, position, email, status
         FROM users
         WHERE id = ?
         LIMIT 1`,
        [id]
    );
    return rows;
};

// Retrieve one user by employee_code
export const findByEmployeeCode = async (employee_code) => {
    const [rows] = await pool.query(
        `SELECT id, role, full_name, username, employee_code, position, email, status
         FROM users
         WHERE employee_code = ?
         LIMIT 1`,
        [employee_code]
    );
    return rows;
};

// Retrieve one user by username (includes password_hash and lock fields for auth)
export const findByUsername = async (username) => {
    const [rows] = await pool.query(
        `SELECT id, role, full_name, username, employee_code, position, email,
                password_hash, status, failed_attempts, locked_until
         FROM users
         WHERE username = ?
         LIMIT 1`,
        [username]
    );
    return rows;
};

// Insert new employee
export const insert = async (user) => {
    const [result] = await pool.query(
        `INSERT INTO users (role, full_name, username, employee_code, position, email, password_hash, status)
         VALUES ('employee', ?, ?, ?, ?, ?, ?, 'active')`,
        [
            user.full_name,
            user.username,
            user.employee_code,
            user.position     ?? null,
            user.email        ?? null,
            user.password_hash
        ]
    );
    return result.insertId;
};

// Update employee
export const update = async (user) => {
    const [result] = await pool.query(
        `UPDATE users
         SET full_name = ?, username = ?, employee_code = ?, position = ?, email = ?, status = ?
         WHERE id = ? AND role = 'employee'`,
        [
            user.full_name,
            user.username,
            user.employee_code,
            user.position ?? null,
            user.email    ?? null,
            user.status,
            user.id
        ]
    );
    return result.affectedRows;
};

// Delete employee
export const remove = async (id) => {
    const [result] = await pool.query(
        `DELETE FROM users WHERE id = ? AND role = 'employee'`,
        [id]
    );
    return result.affectedRows;
};

// Increment failed login attempts
export const incrementFailedAttempts = async (id) => {
    await pool.query(
        `UPDATE users SET failed_attempts = failed_attempts + 1 WHERE id = ?`,
        [id]
    );
};

// Lock account until a given datetime
export const lockUntil = async (id, until) => {
    await pool.query(
        `UPDATE users SET locked_until = ? WHERE id = ?`,
        [until, id]
    );
};

// Reset failed attempts and lock on successful login
export const resetFailedAttempts = async (id) => {
    await pool.query(
        `UPDATE users SET failed_attempts = 0, locked_until = NULL WHERE id = ?`,
        [id]
    );
};
