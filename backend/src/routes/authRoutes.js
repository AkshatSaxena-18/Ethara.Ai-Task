import { Router } from 'express';
import { signupRules, loginRules, signupUser, loginUser } from '../controllers/authController.js';
import validateRequest from '../middleware/validateRequest.js';

const router = Router();

router.post('/signup', signupRules, validateRequest, signupUser);
router.post('/login', loginRules, validateRequest, loginUser);

export default router;