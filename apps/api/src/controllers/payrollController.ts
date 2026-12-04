import { Response } from 'express';
import pool from '../config/db';
import { AuthRequest } from '../middlewares/authMiddleware';
import axios from 'axios';

export const setSalary = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { employee_id, basic_salary, hra, allowances } = req.body;
    const existing = await pool.query('SELECT * FROM employee_salaries WHERE employee_id = $1', [employee_id]);
    
    if (existing.rows.length > 0) {
      await pool.query('UPDATE employee_salaries SET basic_salary = $1, hra = $2, allowances = $3 WHERE employee_id = $4', [basic_salary, hra, allowances, employee_id]);
    } else {
      await pool.query('INSERT INTO employee_salaries (employee_id, basic_salary, hra, allowances) VALUES ($1, $2, $3, $4)', [employee_id, basic_salary, hra, allowances]);
    }
    res.status(200).json({ status: 'success', message: 'Salary structure updated' });
  } catch (error) { console.error(error); res.status(500).json({ status: 'error', message: 'Server error' }); }
};

export const runPayroll = async (req: AuthRequest, res: Response): Promise<void> => {
  const client = await pool.connect();
  try {
    const { month, year } = req.body;
    if (!month || !year) { res.status(400).json({ status: 'error', message: 'Month and year required' }); return; }

    const existingRun = await client.query('SELECT * FROM payroll_runs WHERE month = $1 AND year = $2', [month, year]);
    if (existingRun.rows.length > 0) { res.status(400).json({ status: 'error', message: 'Payroll already processed for this month' }); return; }

    await client.query('BEGIN');
    const payrollRun = await client.query('INSERT INTO payroll_runs (month, year) VALUES ($1, $2) RETURNING id', [month, year]);
    const runId = payrollRun.rows[0].id;

    const employees = await client.query('SELECT e.id, s.basic_salary, s.hra, s.allowances FROM employees e JOIN employee_salaries s ON e.id = s.employee_id WHERE e.status = $1', ['active']);
    if (employees.rows.length === 0) throw new Error('No active employees found with salary structure');

    // Python service ka URL set karo (Environment variable ya localhost)
    const pythonApiUrl = process.env.PAYROLL_SERVICE_URL 
      ? `${process.env.PAYROLL_SERVICE_URL}/api/payroll/calculate` 
      : 'http://localhost:8000/api/payroll/calculate';

    for (const emp of employees.rows) {
      const pythonResponse = await axios.post(pythonApiUrl, {
        basic_salary: Number(emp.basic_salary),
        hra: Number(emp.hra),
        allowances: Number(emp.allowances)
      });

      const { gross_salary, total_deductions, net_salary } = pythonResponse.data;

      await client.query(
        'INSERT INTO payslips (payroll_run_id, employee_id, month, year, gross_salary, total_deductions, net_salary) VALUES ($1, $2, $3, $4, $5, $6, $7)',
        [runId, emp.id, month, year, gross_salary, total_deductions, net_salary]
      );
    }
    await client.query('COMMIT');
    res.status(201).json({ status: 'success', message: `Payroll processed for ${employees.rows.length} employees` });
  } catch (error: any) {
    await client.query('ROLLBACK');
    console.error(error);
    res.status(500).json({ status: 'error', message: error.message || 'Server error' });
  } finally { client.release(); }
};

export const getMyPayslips = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const employeeId = req.user?.id;
    const payslips = await pool.query(
      `SELECT p.* FROM payslips p WHERE p.employee_id = $1 ORDER BY p.year DESC, p.month DESC`, 
      [employeeId]
    );
    res.status(200).json({ status: 'success', data: payslips.rows });
  } catch (error) { console.error(error); res.status(500).json({ status: 'error', message: 'Server error' }); }
};