import { Router } from 'express';
import { applyLeave, getMyLeaves, updateLeaveStatus, getLeaveTypes, getPendingLeaves } from '../controllers/leaveController';
import { protect, restrictTo } from '../middlewares/authMiddleware';

const router = Router();

router.use(protect);

router.get('/types', getLeaveTypes);
router.post('/apply', applyLeave);
router.get('/my-leaves', getMyLeaves);

// Sirf HR, Manager, Admin hi pending leaves dekh sakte hain aur approve/reject kar sakte hain
router.get('/pending', restrictTo('manager', 'hr_officer', 'administrator'), getPendingLeaves);
router.patch('/:id/status', restrictTo('manager', 'hr_officer', 'administrator'), updateLeaveStatus);

export default router;