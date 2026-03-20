import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../index';
import { suggestionSchema } from '../validators/suggestion.validator';
import { sendTelegramMessage, formatSuggestionMessage } from '../utils/telegram';
import { AuthRequest } from '../middleware/auth.middleware';

/**
 * Создание предложения розыгрыша
 * POST /api/suggestions
 */
export const createSuggestion = async (req: Request, res: Response): Promise<void> => {
  try {
    // Валидация входных данных
    const { link, comment } = suggestionSchema.parse(req.body);

    // Получение данных пользователя (если авторизован)
    const userId = (req as AuthRequest).userId;
    const userPublicId = (req as AuthRequest).publicId;

    // Создание предложения в БД
    const suggestion = await prisma.giveawaySuggestion.create({
      data: {
        userId: userId || null,
        userPublicId: userPublicId || null,
        link,
        comment: comment || null,
        status: 'pending',
      },
    });

    // Отправка уведомления в Telegram
    const message = formatSuggestionMessage({
      userPublicId,
      link,
      comment,
      createdAt: suggestion.createdAt.toISOString(),
    });

    await sendTelegramMessage(message);

    res.status(201).json({
      message: 'Предложение отправлено на проверку',
      suggestion: {
        id: suggestion.id,
        status: suggestion.status,
        createdAt: suggestion.createdAt,
      },
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ message: error.errors[0].message });
      return;
    }
    console.error('Create suggestion error:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

/**
 * Получение всех предложений (для админа)
 * GET /api/admin/suggestions
 */
export const getAllSuggestions = async (_req: Request, res: Response): Promise<void> => {
  try {
    const suggestions = await prisma.giveawaySuggestion.findMany({
      orderBy: { createdAt: 'desc' },
    });

    res.json(suggestions);
  } catch (error) {
    console.error('Get suggestions error:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

/**
 * Обновление статуса предложения (для админа)
 * PATCH /api/admin/suggestions/:id
 */
export const updateSuggestionStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status, adminId } = req.body;

    const validStatuses = ['pending', 'reviewed', 'added', 'rejected'];
    if (status && !validStatuses.includes(status)) {
      res.status(400).json({ message: 'Неверный статус' });
      return;
    }

    const suggestion = await prisma.giveawaySuggestion.update({
      where: { id },
      data: {
        status: status || 'reviewed',
        adminId: adminId || null,
        reviewedAt: status ? new Date() : undefined,
      },
    });

    res.json(suggestion);
  } catch (error) {
    console.error('Update suggestion error:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

/**
 * Получение истории предложений пользователя
 * GET /api/user/suggestions
 */
export const getUserSuggestions = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = (req as AuthRequest).userId;

    if (!userId) {
      res.status(401).json({ message: 'Требуется авторизация' });
      return;
    }

    const suggestions = await prisma.giveawaySuggestion.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    res.json(suggestions);
  } catch (error) {
    console.error('Get user suggestions error:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};
