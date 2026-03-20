import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware';
import { getAllAdmin, create, update, remove } from '../controllers/giveaway.controller';

const router = Router();

// Все роуты защищены middleware авторизации
router.use(authMiddleware);

// GET /api/admin/giveaways - Получить все розыгрыши (включая неактивные)
router.get('/giveaways', getAllAdmin);

// POST /api/admin/giveaways - Создать розыгрыш
router.post('/giveaways', create);

// PATCH /api/admin/giveaways/:id - Обновить розыгрыш
router.patch('/giveaways/:id', update);

// DELETE /api/admin/giveaways/:id - Удалить розыгрыш
router.delete('/giveaways/:id', remove);

export default router;
