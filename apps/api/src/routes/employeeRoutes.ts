import { Router } from 'express';
import { getAllEmployees, createEmployee } from '../controllers/employeeController';
import { protect, restrictTo } from '../middlewares/authMiddleware';

const router = Router();

// Yahan 'employee' add kiya hai taaki naya register karne wala bhi list dekh sake
router.get('/', protect, restrictTo('administrator', 'hr_officer', 'employee'), getAllEmployees);

// Sirf admin/hr hi naya employee add kar sakte hain
router.post('/', protect, restrictTo('administrator', 'hr_officer'), createEmployee);

export default router;