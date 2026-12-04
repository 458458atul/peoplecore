import { Request, Response } from 'express';
import pool from '../config/db';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// Register API
export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { employee_code, first_name, last_name, email, password, role, date_of_joining } = req.body;

    // 1. Validate inputs
    if (!email || !password || !first_name || !last_name || !employee_code) {
      res.status(400).json({ status: 'error', message: 'All fields are required' });
      return;
    }

    // 2. Check if user exists
    const userExists = await pool.query('SELECT * FROM employees WHERE email = $1', [email]);
    if (userExists.rows.length > 0) {
      res.status(409).json({ status: 'error', message: 'Email already exists' });
      return;
    }

    // 3. Hash password
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    // 4. Insert user
    const newUser = await pool.query(
      `INSERT INTO employees (employee_code, first_name, last_name, email, password_hash, role, date_of_joining) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id, email, role`,
      [employee_code, first_name, last_name, email, password_hash, role || 'employee', date_of_joining || new Date()]
    );

    res.status(201).json({ 
      status: 'success', 
      message: 'User registered successfully',
      data: newUser.rows[0] 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
};

// Login API
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    // 1. Validate inputs
    if (!email || !password) {
      res.status(400).json({ status: 'error', message: 'Email and password are required' });
      return;
    }

    // 2. Check user
    const userResult = await pool.query('SELECT * FROM employees WHERE email = $1', [email]);
    if (userResult.rows.length === 0) {
      res.status(401).json({ status: 'error', message: 'Invalid credentials' });
      return;
    }

    const user = userResult.rows[0];

    // 3. Check password
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      res.status(401).json({ status: 'error', message: 'Invalid credentials' });
      return;
    }

    // 4. Generate JWT Token
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_ACCESS_SECRET || 'change_me_access',
      { expiresIn: '15m' }
    );

    res.status(200).json({
      status: 'success',
      message: 'Logged in successfully',
      token,
      user: { id: user.id, email: user.email, role: user.role }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
};