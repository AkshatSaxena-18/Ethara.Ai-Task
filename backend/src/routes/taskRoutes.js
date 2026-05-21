import { Router } from 'express';
import { body } from 'express-validator';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';
import validateRequest from '../middleware/validateRequest.js';
import {
  createTask,
  deleteTask,
  getTasks,
  taskCreateRules,
  taskIdRule,
  updateTask,
} from '../controllers/taskController.js';

const router = Router();

router.use(protect);

router.get('/', getTasks);
router.post('/', authorizeRoles('Admin'), taskCreateRules, validateRequest, createTask);
router.patch(
  '/:id',
  taskIdRule,
  body('status').optional().isIn(['Todo', 'In Progress', 'Done']).withMessage('Invalid status'),
  validateRequest,
  updateTask
);
router.delete('/:id', authorizeRoles('Admin'), taskIdRule, validateRequest, deleteTask);

export default router;