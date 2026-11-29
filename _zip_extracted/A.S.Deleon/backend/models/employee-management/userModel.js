import pool from '../config/db.js';

// Find an employee by their QR / employee code
export const findByEmployeeCode = async (employee_code) => {
    const [rows] = await pool.query(
        `SELECT * FROM user WHERE employee_code = ?`,
        [employee_code]
    );
    return rows;
};

// Get all active employees (for the attendance and payroll pages)
export const fetchAllEmployees = async () => {
    const [rows] = await pool.query(
        `SELECT id, full_name, position, employee_code, role, status
         FROM user
         WHERE role = 'employee'
         ORDER BY full_name ASC`
    );
    return rows;
};
