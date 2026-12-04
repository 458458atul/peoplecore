import { Router } from 'express';
import { getAllEmployees, createEmployee } from '../controllers/employeeController';
import { protect, restrictTo } from '../middlewares/authMiddleware';

const router = Router();

// Employee role ko bhi list dekhne ki permission di
router.get('/', protect, restrictTo('administrator', 'hr_officer', 'employee'), getAllEmployees);
router.post('/', protect, restrictTo('administrator', 'hr_officer'), createEmployee);

export default router;