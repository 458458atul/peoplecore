import { Response } from 'express';
import pool from '../config/db';
import { AuthRequest } from '../middlewares/authMiddleware';

// 1. Check-In API
export const checkIn = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const employeeId = req.user?.id;
    
    // Check if already checked in today
    const todayCheckIn = await pool.query(
      "SELECT * FROM attendance_events WHERE employee_id = $1 AND event_type = 'check_in' AND DATE(event_time) = CURRENT_DATE",
      [employeeId]
    );

    if (todayCheckIn.rows.length > 0) {
      res.status(400).json({ status: 'error', message: 'Already checked in for today' });
      return;
    }

    const newEvent = await pool.query(
      "INSERT INTO attendance_events (employee_id, event_type) VALUES ($1, 'check_in') RETURNING *",
      [employeeId]
    );

    res.status(201).json({ 
      status: 'success', 
      message: 'Checked in successfully', 
      data: newEvent.rows[0] 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// 2. Check-Out API
export const checkOut = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const employeeId = req.user?.id;

    // Check if checked in today
    const todayCheckIn = await pool.query(
      "SELECT * FROM attendance_events WHERE employee_id = $1 AND event_type = 'check_in' AND DATE(event_time) = CURRENT_DATE",
      [employeeId]
    );

    if (todayCheckIn.rows.length === 0) {
      res.status(400).json({ status: 'error', message: 'You have not checked in today' });
      return;
    }

    // Check if already checked out
    const todayCheckOut = await pool.query(
      "SELECT * FROM attendance_events WHERE employee_id = $1 AND event_type = 'check_out' AND DATE(event_time) = CURRENT_DATE",
      [employeeId]
    );

    if (todayCheckOut.rows.length > 0) {
      res.status(400).json({ status: 'error', message: 'Already checked out for today' });
      return;
    }

    const newEvent = await pool.query(
      "INSERT INTO attendance_events (employee_id, event_type) VALUES ($1, 'check_out') RETURNING *",
      [employeeId]
    );

    res.status(201).json({ 
      status: 'success', 
      message: 'Checked out successfully', 
      data: newEvent.rows[0] 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// 3. Get My Attendance History
export const getMyAttendance = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const employeeId = req.user?.id;
    
    const history = await pool.query(
      "SELECT * FROM attendance_events WHERE employee_id = $1 ORDER BY event_time DESC",
      [employeeId]
    );

    res.status(200).json({ status: 'success', data: history.rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};