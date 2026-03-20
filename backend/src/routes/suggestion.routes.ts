import { Router } from 'express';
import {
  createSuggestion,
  getAllSuggestions,
  updateSuggestionStatus,
  getUserSuggestions,
} from '../controllers/suggestion.controller';
import { authMiddleware, userAuthMiddleware } from '../middleware/auth.middleware';

const router = Router();

// Публичные маршруты (доступны всем)
router.post('/', createSuggestion);

// Маршруты для пользователей (требуется авторизация пользователя)
router.get('/user', userAuthMiddleware, getUserSuggestions);

// Маршруты для админа (требуется авторизация админа)
router.get('/admin', authMiddleware, getAllSuggestions);
router.patch('/admin/:id', authMiddleware, updateSuggestionStatus);

export default router;
