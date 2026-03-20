import { Router } from 'express';
import {
  trackParticipation,
  getRegistrations,
  getActiveUsers,
  getGiveawayParticipants,
  getDailyStats,
  getDashboard,
  exportStats,
} from '../controllers/stats.controller';
import { userAuthMiddleware, authMiddleware } from '../middleware/auth.middleware';

const router = Router();

// Публичные маршруты (не требуют авторизации)
// Нет публичных маршрутов - вся статистика только для авторизованных

// Маршруты для пользователей (требуется авторизация пользователя)
router.post('/participate', userAuthMiddleware, trackParticipation);

// Маршруты для админа (требуется авторизация админа)
router.get('/registrations', authMiddleware, getRegistrations);
router.get('/active-users', authMiddleware, getActiveUsers);
router.get('/giveaway/:id/participants', authMiddleware, getGiveawayParticipants);
router.get('/daily', authMiddleware, getDailyStats);
router.get('/dashboard', authMiddleware, getDashboard);
router.get('/export', authMiddleware, exportStats);

export default router;
