import pool from '../config/db.js';

// Find all attendance records for a specific user and date
export const findByUserAndDate = async (user_id, work_date) => {
    const [rows] = await pool.query(
        `SELECT * FROM attendance WHERE user_id = ? AND work_date = ?`,
        [user_id, work_date]
    );
    return rows;
};

// Find a single attendance record by its id
export const findById = async (id) => {
    const [rows] = await pool.query(
        `SELECT * FROM attendance WHERE id = ?`,
        [id]
    );
    return rows;
};

// Get all attendance records (for the attendance page)
export const fetchAll = async () => {
    const [rows] = await pool.query(
        `SELECT a.*, u.full_name, u.position
         FROM attendance a
         JOIN user u ON u.id = a.user_id
         ORDER BY a.work_date DESC, a.time_in DESC`
    );
    return rows;
};

// Insert a new attendance record (time in)
export const insert = async ({ user_id, work_date, time_in, time_out, status, late_minutes }) => {
    const [result] = await pool.query(
        `INSERT INTO attendance (user_id, work_date, time_in, time_out, status, late_minutes)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [user_id, work_date, time_in, time_out, status, late_minutes]
    );
    return result.insertId;
};

// Update an existing attendance record (time out or undo)
export const update = async ({ id, time_in, time_out, status, late_minutes }) => {
    const [result] = await pool.query(
        `UPDATE attendance SET time_in = ?, time_out = ?, status = ?, late_minutes = ? WHERE id = ?`,
        [time_in, time_out, status, late_minutes, id]
    );
    return result.affectedRows;
};

// Delete an attendance record (undo time in)
export const remove = async (id) => {
    const [result] = await pool.query(
        `DELETE FROM attendance WHERE id = ?`,
        [id]
    );
    return result.affectedRows;
};
