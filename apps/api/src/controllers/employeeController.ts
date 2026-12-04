import { Response } from 'express';
import pool from '../config/db';
import { AuthRequest } from '../middlewares/authMiddleware';
import bcrypt from 'bcryptjs';

export const getAllEmployees = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await pool.query(
      'SELECT id, employee_code, first_name, last_name, email, role, status FROM employees'
    );
    res.status(200).json({ status: 'success', data: result.rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// NAYA FUNCTION: Add Employee
export const createEmployee = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { employee_code, first_name, last_name, email, password, role, date_of_joining } = req.body;

    // Validation
    if (!employee_code || !first_name || !last_name || !email || !password || !date_of_joining) {
      res.status(400).json({ status: 'error', message: 'All fields are required' });
      return;
    }

    // Check if email exists
    const userExists = await pool.query('SELECT * FROM employees WHERE email = $1 OR employee_code = $2', [email, employee_code]);
    if (userExists.rows.length > 0) {
      res.status(409).json({ status: 'error', message: 'Email or Employee Code already exists' });
      return;
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    // Insert into DB
    const newEmployee = await pool.query(
      `INSERT INTO employees (employee_code, first_name, last_name, email, password_hash, role, date_of_joining) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id, employee_code, first_name, last_name, email, role`,
      [employee_code, first_name, last_name, email, password_hash, role || 'employee', date_of_joining]
    );

    res.status(201).json({ 
      status: 'success', 
      message: 'Employee added successfully', 
      data: newEmployee.rows[0] 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
};