import { Router } from 'express';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';
import { getUsers } from '../controllers/authController.js';

const router = Router();

router.use(protect, authorizeRoles('Admin'));
router.get('/', getUsers);

export default router;