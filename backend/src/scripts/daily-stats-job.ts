import cron from 'node-cron';
import { prisma } from '../index';
import { getMoscowStartOfDay } from '../services/stats-aggregator.service';

/**
 * Cron задача: создание дневной статистики в 00:00 МСК
 * Запускается каждый день в 21:00 UTC (00:00 МСК)
 */
export const startDailyStatsJob = (): void => {
  // 0 21 * * * = каждый день в 21:00 UTC (00:00 МСК)
  cron.schedule('0 21 * * *', async () => {
    console.log('📊 Выполняется ежедневная агрегация статистики...');
    
    try {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      
      const moscowDate = getMoscowStartOfDay(yesterday);
      
      // Получаем все участия за вчерашний день
      const startOfDay = moscowDate;
      const endOfDay = new Date(moscowDate);
      endOfDay.setHours(23, 59, 59, 999);
      
      // Считаем уникальных активных пользователей за вчера
      const participations = await prisma.participation.findMany({
        where: {
          createdAt: {
            gte: startOfDay,
            lte: endOfDay,
          },
        },
        select: {
          userId: true,
        },
        distinct: ['userId'],
      });
      
      const activeUsers = participations.length;
      
      // Считаем общее количество участий за вчера
      const totalParticipations = await prisma.participation.count({
        where: {
          createdAt: {
            gte: startOfDay,
            lte: endOfDay,
          },
        },
      });
      
      // Считаем новых пользователей за вчера
      const newRegistrations = await prisma.user.count({
        where: {
          createdAt: {
            gte: startOfDay,
            lte: endOfDay,
          },
        },
      });
      
      // Создаём или обновляем запись дневной статистики
      await prisma.dailyStats.upsert({
        where: { date: moscowDate },
        update: {
          newRegistrations,
          activeUsers,
          totalParticipations,
        },
        create: {
          date: moscowDate,
          newRegistrations,
          activeUsers,
          totalParticipations,
        },
      });
      
      console.log(`✅ Статистика за ${moscowDate.toISOString().split('T')[0]}: ` +
        `регистрации=${newRegistrations}, активные=${activeUsers}, участия=${totalParticipations}`);
      
      // Удаляем старые данные (старше 90 дней)
      await cleanupOldStats(90);
      
    } catch (error) {
      console.error('❌ Ошибка при агрегации статистики:', error);
    }
  });
  
  console.log('🕒 Cron задача статистики запущена (00:00 МСК)');
};

/**
 * Очистка старых данных статистики
 * @param days - количество дней хранения
 */
export const cleanupOldStats = async (days: number): Promise<void> => {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);
  
  // Удаляем старые участия
  const deletedParticipations = await prisma.participation.deleteMany({
    where: {
      createdAt: {
        lt: cutoffDate,
      },
    },
  });
  
  // Удаляем старую дневную статистику
  const deletedDailyStats = await prisma.dailyStats.deleteMany({
    where: {
      date: {
        lt: cutoffDate,
      },
    },
  });
  
  console.log(`🗑️ Удалено старых записей: участия=${deletedParticipations.count}, статистика=${deletedDailyStats.count}`);
};

/**
 * Инициализация cron задач
 */
export const initStatsJobs = (): void => {
  startDailyStatsJob();
};
