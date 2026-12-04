import { Response } from 'express';
import pool from '../config/db';
import { AuthRequest } from '../middlewares/authMiddleware';

export const getLeaveTypes = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const types = await pool.query('SELECT * FROM leave_types');
    res.status(200).json({ status: 'success', data: types.rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

export const applyLeave = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const employeeId = req.user?.id;
    const { leave_type_id, start_date, end_date, reason } = req.body;
    
    if (!leave_type_id || !start_date || !end_date) {
      res.status(400).json({ status: 'error', message: 'All fields are required' }); return;
    }

    const start = new Date(start_date); 
    const end = new Date(end_date);
    const total_days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 3600 * 24)) + 1;
    const year = start.getFullYear();

    let balance = await pool.query(
      `SELECT * FROM leave_balances WHERE employee_id = $1 AND leave_type_id = $2 AND year = $3`, 
      [employeeId, leave_type_id, year]
    );

    if (balance.rows.length === 0) {
      const leaveType = await pool.query('SELECT max_days_per_year FROM leave_types WHERE id = $1', [leave_type_id]);
      const maxDays = leaveType.rows[0]?.max_days_per_year || 10;
      balance = await pool.query(
        `INSERT INTO leave_balances (employee_id, leave_type_id, year, total_allocated, used) VALUES ($1, $2, $3, $4, 0) RETURNING *`,
        [employeeId, leave_type_id, year, maxDays]
      );
    }

    const available = balance.rows[0].total_allocated - balance.rows[0].used;
    if (total_days > available) { 
      res.status(400).json({ status: 'error', message: `Insufficient balance. Available: ${available} days` }); 
      return; 
    }
    
    const newLeave = await pool.query(
      `INSERT INTO leave_requests (employee_id, leave_type_id, start_date, end_date, total_days, reason) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`, 
      [employeeId, leave_type_id, start_date, end_date, total_days, reason]
    );
    
    res.status(201).json({ status: 'success', message: 'Leave applied successfully', data: newLeave.rows[0] });
  } catch (error) { 
    console.error(error); 
    res.status(500).json({ status: 'error', message: 'Server error' }); 
  }
};

export const getMyLeaves = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const employeeId = req.user?.id;
    const leaves = await pool.query(
      `SELECT lr.*, lt.name as leave_type FROM leave_requests lr JOIN leave_types lt ON lr.leave_type_id = lt.id WHERE lr.employee_id = $1 ORDER BY lr.created_at DESC`, 
      [employeeId]
    );
    res.status(200).json({ status: 'success', data: leaves.rows });
  } catch (error) { console.error(error); res.status(500).json({ status: 'error', message: 'Server error' }); }
};

// NAYA FUNCTION: HR/Manager ke liye saari pending leaves dekhna
export const getPendingLeaves = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const leaves = await pool.query(
      `SELECT lr.*, lt.name as leave_type, e.first_name, e.last_name 
       FROM leave_requests lr 
       JOIN leave_types lt ON lr.leave_type_id = lt.id 
       JOIN employees e ON lr.employee_id = e.id
       WHERE lr.status = 'pending' ORDER BY lr.created_at DESC`
    );
    res.status(200).json({ status: 'success', data: leaves.rows });
  } catch (error) { 
    console.error(error); 
    res.status(500).json({ status: 'error', message: 'Server error' }); 
  }
};

// Approve / Reject karne ka function
export const updateLeaveStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params; 
    const { status } = req.body;
    
    const leaveRes = await pool.query('SELECT * FROM leave_requests WHERE id = $1', [id]);
    if (leaveRes.rows.length === 0) { res.status(404).json({ status: 'error', message: 'Not found' }); return; }
    
    const leave = leaveRes.rows[0];
    const updatedLeave = await pool.query(`UPDATE leave_requests SET status = $1 WHERE id = $2 RETURNING *`, [status, id]);
    
    if (status === 'approved') {
      await pool.query(
        `UPDATE leave_balances SET used = used + $1 WHERE employee_id = $2 AND leave_type_id = $3 AND year = $4`, 
        [leave.total_days, leave.employee_id, leave.leave_type_id, new Date(leave.start_date).getFullYear()]
      );
    }
    
    res.status(200).json({ status: 'success', message: `Leave ${status}`, data: updatedLeave.rows[0] });
  } catch (error) { 
    console.error(error); 
    res.status(500).json({ status: 'error', message: 'Server error' }); 
  }
};