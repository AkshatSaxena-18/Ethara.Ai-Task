import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { getDashboardSummary } from '../controllers/taskController.js';

const router = Router();

router.use(protect);
router.get('/summary', getDashboardSummary);

export default router;