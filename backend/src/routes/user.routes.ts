import { Router } from 'express';
import {
  register,
  login,
  getMe,
  updateSettings,
  deleteAccount,
} from '../controllers/user.controller';
import { userAuthMiddleware } from '../middleware/auth.middleware';

const router = Router();

// Публичные маршруты (не требуют авторизации)
router.post('/register', register);
router.post('/login', login);

// Защищённые маршруты (требуют авторизации)
router.get('/me', userAuthMiddleware, getMe);
router.patch('/settings', userAuthMiddleware, updateSettings);
router.delete('/account', userAuthMiddleware, deleteAccount);

export default router;
