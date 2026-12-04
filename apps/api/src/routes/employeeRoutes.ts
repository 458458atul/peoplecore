import { Router } from 'express';
import { getAllEmployees, createEmployee } from '../controllers/employeeController';
import { protect, restrictTo } from '../middlewares/authMiddleware';

const router = Router();

router.get('/', protect, restrictTo('administrator', 'hr_officer'), getAllEmployees);
// Naya route (Sirf admin aur HR add kar sakte hain)
router.post('/', protect, restrictTo('administrator', 'hr_officer'), createEmployee);

export default router;