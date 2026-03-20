import { Router } from 'express';
import { getAll, getById, getActive } from '../controllers/giveaway.controller';

const router = Router();

// GET /api/giveaways - Получить все активные розыгрыши
router.get('/giveaways', getAll);

// GET /api/giveaways/active - Получить только активные розыгрыши
router.get('/giveaways/active', getActive);

// GET /api/giveaways/:id - Получить розыгрыш по ID
router.get('/giveaways/:id', getById);

export default router;
