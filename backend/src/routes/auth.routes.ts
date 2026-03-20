import { Router } from 'express';
import { login, getMe } from '../controllers/auth.controller';
import { loginLimiter } from '../middleware/rateLimiter';

const router = Router();

// POST /api/admin/login - Вход админа (с rate limiting)
router.post('/login', loginLimiter, login);

// GET /api/admin/me - Получить текущего админа
router.get('/me', getMe);

export default router;
