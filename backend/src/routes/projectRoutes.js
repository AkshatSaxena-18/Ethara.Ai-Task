import { Router } from 'express';
import { body, param } from 'express-validator';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';
import validateRequest from '../middleware/validateRequest.js';
import {
  addMember,
  createProject,
  deleteProject,
  getProjectById,
  getProjects,
  projectCreateRules,
  projectIdRule,
  removeMember,
  updateProject,
} from '../controllers/projectController.js';

const router = Router();

router.use(protect);

router.get('/', getProjects);
router.get('/:id', projectIdRule, validateRequest, getProjectById);
router.post('/', authorizeRoles('Admin'), projectCreateRules, validateRequest, createProject);
router.put('/:id', authorizeRoles('Admin'), projectIdRule, validateRequest, updateProject);
router.delete('/:id', authorizeRoles('Admin'), projectIdRule, validateRequest, deleteProject);
router.patch(
  '/:id/members',
  authorizeRoles('Admin'),
  projectIdRule,
  body('userId').isMongoId().withMessage('Valid user id is required'),
  validateRequest,
  addMember
);
router.delete(
  '/:id/members/:userId',
  authorizeRoles('Admin'),
  projectIdRule,
  param('userId').isMongoId().withMessage('Valid user id is required'),
  validateRequest,
  removeMember
);

export default router;