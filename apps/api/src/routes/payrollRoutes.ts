import { Router } from 'express';
import { setSalary, runPayroll, getMyPayslips } from '../controllers/payrollController';
import { protect, restrictTo } from '../middlewares/authMiddleware';

const router = Router();

router.use(protect);

router.get('/my-payslips', getMyPayslips);
// Sirf HR ya Admin hi salary set aur payroll run kar sakte hain
router.post('/set-salary', restrictTo('hr_officer', 'administrator'), setSalary);
router.post('/run', restrictTo('payroll_specialist', 'administrator'), runPayroll);

export default router;