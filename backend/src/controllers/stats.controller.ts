import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../index';
import { AuthRequest } from '../middleware/auth.middleware';
import {
  getMoscowStartOfDay,
  getMoscowEndOfDay,
  getMoscowStartOfWeek,
  getMoscowEndOfWeek,
  getMoscowStartOfMonth,
  getMoscowEndOfMonth,
  incrementDailyActivity,
} from '../services/stats-aggregator.service';

/**
 * Трекинг участия пользователя в розыгрыше
 * POST /api/stats/participate
 */
export const trackParticipation = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = (req as AuthRequest).userId;

    console.log('Track participation - userId:', userId);

    if (!userId) {
      res.status(401).json({ message: 'Требуется авторизация' });
      return;
    }

    const schema = z.object({
      giveawayId: z.string().uuid(),
    });

    const { giveawayId } = schema.parse(req.body);
    console.log('Track participation - giveawayId:', giveawayId);

    // Проверяем, существует ли розыгрыш
    const giveaway = await prisma.giveaway.findUnique({
      where: { id: giveawayId },
    });

    if (!giveaway) {
      console.log('Giveaway not found:', giveawayId);
      res.status(404).json({ message: 'Розыгрыш не найден' });
      return;
    }

    // Пытаемся создать участие
    // Если уже участвовал - вернётся ошибка unique constraint
    try {
      await prisma.participation.create({
        data: {
          userId,
          giveawayId,
        },
      });

      console.log('Participation created, incrementing daily stats...');

      // Инкремент счётчиков: 1 уникальный пользователь, 1 участие
      await incrementDailyActivity(1, 1);

      console.log('Daily stats incremented');

      res.status(201).json({
        message: 'Участие засчитано',
        success: true,
      });
    } catch (error: any) {
      console.log('Participation create error:', error);
      // Если ошибка unique constraint - пользователь уже участвует
      if (error.code === 'P2002') {
        res.status(409).json({
          message: 'Вы уже участвуете в этом розыгрыше',
          success: false,
          alreadyParticipated: true,
        });
        return;
      }
      throw error;
    }
  } catch (error: any) {
    console.error('Track participation error:', error);
    if (error instanceof z.ZodError) {
      res.status(400).json({ message: error.errors[0].message });
      return;
    }
    res.status(500).json({ message: 'Ошибка сервера: ' + error.message });
  }
};

/**
 * Получить статистику регистраций
 * GET /api/stats/registrations?period=day|week|month
 */
export const getRegistrations = async (req: Request, res: Response): Promise<void> => {
  try {
    const { period = 'day' } = req.query;
    const now = new Date();

    let startDate: Date;
    let endDate: Date;

    if (period === 'day') {
      startDate = getMoscowStartOfDay(now);
      endDate = getMoscowEndOfDay(now);
    } else if (period === 'week') {
      startDate = getMoscowStartOfWeek(now);
      endDate = getMoscowEndOfWeek(now);
    } else if (period === 'month') {
      startDate = getMoscowStartOfMonth(now);
      endDate = getMoscowEndOfMonth(now);
    } else {
      res.status(400).json({ message: 'Неверный период. Используйте: day, week, month' });
      return;
    }

    // Считаем новых пользователей за период
    const newUsersCount = await prisma.user.count({
      where: {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
    });

    // Получаем дневную статистику за период
    const dailyStats = await prisma.dailyStats.findMany({
      where: {
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { date: 'asc' },
    });

    // Суммируем регистрации из дневной статистики
    const totalRegistrations = dailyStats.reduce((sum, stat) => sum + stat.newRegistrations, 0);

    res.json({
      period,
      startDate,
      endDate,
      newUsersCount,
      totalRegistrations,
      dailyStats: dailyStats.map(stat => ({
        date: stat.date,
        newRegistrations: stat.newRegistrations,
      })),
    });
  } catch (error) {
    console.error('Get registrations error:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

/**
 * Получить статистику активных пользователей
 * GET /api/stats/active-users?period=day|week|month
 */
export const getActiveUsers = async (req: Request, res: Response): Promise<void> => {
  try {
    const { period = 'day' } = req.query;
    const now = new Date();

    let startDate: Date;
    let endDate: Date;

    if (period === 'day') {
      startDate = getMoscowStartOfDay(now);
      endDate = getMoscowEndOfDay(now);
    } else if (period === 'week') {
      startDate = getMoscowStartOfWeek(now);
      endDate = getMoscowEndOfWeek(now);
    } else if (period === 'month') {
      startDate = getMoscowStartOfMonth(now);
      endDate = getMoscowEndOfMonth(now);
    } else {
      res.status(400).json({ message: 'Неверный период' });
      return;
    }

    // Уникальные пользователи, которые участвовали в розыгрышах за период
    const participations = await prisma.participation.findMany({
      where: {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      select: {
        userId: true,
      },
      distinct: ['userId'],
    });

    const uniqueActiveUsers = participations.length;

    // Общее количество участий за период
    const totalParticipations = await prisma.participation.count({
      where: {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
    });

    // Получаем дневную статистику
    const dailyStats = await prisma.dailyStats.findMany({
      where: {
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { date: 'asc' },
    });

    res.json({
      period,
      startDate,
      endDate,
      uniqueActiveUsers,
      totalParticipations,
      dailyStats: dailyStats.map(stat => ({
        date: stat.date,
        activeUsers: stat.activeUsers,
        totalParticipations: stat.totalParticipations,
      })),
    });
  } catch (error) {
    console.error('Get active users error:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

/**
 * Получить статистику по розыгрышу
 * GET /api/stats/giveaway/:id/participants
 */
export const getGiveawayParticipants = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    // Уникальные участники розыгрыша
    const participations = await prisma.participation.findMany({
      where: { giveawayId: id },
      select: {
        userId: true,
        createdAt: true,
        user: {
          select: {
            publicId: true,
            createdAt: true,
          },
        },
      },
    });

    const uniqueParticipants = participations.length;
    const firstParticipationDate = participations.length > 0 
      ? participations.reduce((min, p) => p.createdAt < min ? p.createdAt : min, participations[0].createdAt)
      : null;

    res.json({
      giveawayId: id,
      uniqueParticipants,
      totalParticipations: participations.length,
      firstParticipationDate,
      participants: participations.map(p => ({
        userId: p.userId,
        publicId: p.user.publicId,
        participatedAt: p.createdAt,
      })),
    });
  } catch (error) {
    console.error('Get giveaway participants error:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

/**
 * Получить дневную статистику за период
 * GET /api/stats/daily?from=2026-03-01&to=2026-03-18
 */
export const getDailyStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const { from, to } = req.query;

    if (!from || !to) {
      res.status(400).json({ message: 'Требуется указать from и to даты (YYYY-MM-DD)' });
      return;
    }

    const startDate = new Date(from as string);
    const endDate = new Date(to as string);

    const dailyStats = await prisma.dailyStats.findMany({
      where: {
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { date: 'asc' },
    });

    res.json({
      from: startDate,
      to: endDate,
      stats: dailyStats.map(stat => ({
        date: stat.date,
        newRegistrations: stat.newRegistrations,
        activeUsers: stat.activeUsers,
        totalParticipations: stat.totalParticipations,
        createdAt: stat.createdAt,
      })),
    });
  } catch (error) {
    console.error('Get daily stats error:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

/**
 * Получить общую сводку для дашборда
 * GET /api/stats/dashboard
 */
export const getDashboard = async (_req: Request, res: Response): Promise<void> => {
  try {
    const now = new Date();

    // Сегодня
    const todayStart = getMoscowStartOfDay(now);
    const todayEnd = getMoscowEndOfDay(now);

    console.log('Dashboard: todayStart=', todayStart, 'todayEnd=', todayEnd);

    // Всего пользователей
    const totalUsers = await prisma.user.count();
    console.log('totalUsers:', totalUsers);

    // Всего розыгрышей
    const totalGiveaways = await prisma.giveaway.count({
      where: { isActive: true },
    });
    console.log('totalGiveaways:', totalGiveaways);

    // Всего участий
    const totalParticipations = await prisma.participation.count();
    console.log('totalParticipations:', totalParticipations);

    // Сегодняшняя статистика
    const todayStats = await prisma.dailyStats.findUnique({
      where: { date: todayStart },
    });
    console.log('todayStats:', todayStats);

    // Активные пользователи за сегодня
    const todayActiveUsers = await prisma.participation.count({
      where: {
        createdAt: {
          gte: todayStart,
          lte: todayEnd,
        },
      },
    });
    console.log('todayActiveUsers:', todayActiveUsers);

    // Конверсия за сегодня
    const todayRegistrations = todayStats?.newRegistrations || 0;
    const conversionRate = todayRegistrations > 0
      ? Math.round((todayActiveUsers / todayRegistrations) * 10000) / 100
      : 0;

    // Топ розыгрышей по уникальным участникам
    console.log('Fetching top giveaways...');
    const topGiveaways = await prisma.participation.groupBy({
      by: ['giveawayId'],
      _count: {
        userId: true,
      },
      orderBy: {
        _count: {
          userId: 'desc',
        },
      },
      take: 10,
    });
    console.log('topGiveaways:', topGiveaways);

    // Получаем детали розыгрышей
    const topGiveawaysWithDetails = await Promise.all(
      topGiveaways.map(async (item) => {
        const giveaway = await prisma.giveaway.findUnique({
          where: { id: item.giveawayId },
          select: {
            id: true,
            title: true,
            isActive: true,
          },
        });

        return {
          giveawayId: item.giveawayId,
          title: giveaway?.title || 'Unknown',
          isActive: giveaway?.isActive || false,
          uniqueParticipants: item._count.userId,
        };
      })
    );
    console.log('topGiveawaysWithDetails:', topGiveawaysWithDetails);

    res.json({
      overview: {
        totalUsers,
        totalGiveaways,
        totalParticipations,
        todayStats: {
          newRegistrations: todayRegistrations,
          activeUsers: todayActiveUsers,
          conversionRate,
        },
      },
      topGiveaways: topGiveawaysWithDetails,
    });
  } catch (error: any) {
    console.error('Get dashboard error:', error);
    res.status(500).json({ message: 'Ошибка сервера: ' + error.message });
  }
};

/**
 * Экспорт статистики за месяц в CSV
 * GET /api/stats/export?month=2026-03
 */
export const exportStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const { month } = req.query;
    
    if (!month || !/^\d{4}-\d{2}$/.test(month as string)) {
      res.status(400).json({ message: 'Неверный формат месяца. Используйте YYYY-MM' });
      return;
    }
    
    const [year, monthNum] = (month as string).split('-').map(Number);
    const startDate = new Date(year, monthNum - 1, 1);
    const endDate = new Date(year, monthNum, 0);
    
    const dailyStats = await prisma.dailyStats.findMany({
      where: {
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { date: 'asc' },
    });
    
    // Генерация CSV
    const csvRows = [
      ['Дата', 'Новые регистрации', 'Активные пользователи', 'Всего участий'],
      ...dailyStats.map(stat => [
        stat.date.toISOString().split('T')[0],
        stat.newRegistrations,
        stat.activeUsers,
        stat.totalParticipations,
      ]),
      // Итого
      [
        'Итого',
        dailyStats.reduce((sum, s) => sum + s.newRegistrations, 0),
        dailyStats.reduce((sum, s) => sum + s.activeUsers, 0),
        dailyStats.reduce((sum, s) => sum + s.totalParticipations, 0),
      ],
    ];
    
    const csvContent = csvRows.map(row => row.join(',')).join('\n');
    
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename=stats-${month}.csv`);
    res.send(csvContent);
  } catch (error) {
    console.error('Export stats error:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};
