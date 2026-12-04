import { Router } from 'express';
import { checkIn, checkOut, getMyAttendance } from '../controllers/attendanceController';
import { protect } from '../middlewares/authMiddleware';

const router = Router();

// Sabhi attendance routes ke liye login karna zaroori hai (protect middleware)
router.use(protect);

router.post('/check-in', checkIn);
router.post('/check-out', checkOut);
router.get('/my-history', getMyAttendance);

export default router;