import { Router } from 'express';
import { applyLeave, getMyLeaves, updateLeaveStatus, getLeaveTypes } from '../controllers/leaveController';
import { protect, restrictTo } from '../middlewares/authMiddleware';

const router = Router();

router.use(protect);

router.get('/types', getLeaveTypes); 
router.post('/apply', applyLeave);
router.get('/my-leaves', getMyLeaves);
router.patch('/:id/status', restrictTo('manager', 'hr_officer', 'administrator'), updateLeaveStatus);

export default router;