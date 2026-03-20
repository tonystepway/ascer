import { prisma } from '../index';

/**
 * Инкремент счётчика новых регистраций за сегодня
 */
export const incrementDailyRegistrations = async (): Promise<void> => {
  const today = getMoscowDate();
  
  await prisma.dailyStats.upsert({
    where: { date: today },
    update: { newRegistrations: { increment: 1 } },
    create: {
      date: today,
      newRegistrations: 1,
      activeUsers: 0,
      totalParticipations: 0,
    },
  });
};

/**
 * Инкремент счётчика активностей за сегодня
 * @param activeUsersCount - количество уникальных пользователей (1 или 0)
 */
export const incrementDailyActivity = async (
  activeUsersCount: number,
  totalParticipationsCount: number
): Promise<void> => {
  try {
    const today = getMoscowDate();
    
    console.log('Incrementing daily activity for date:', today.toISOString());

    await prisma.dailyStats.upsert({
      where: { date: today },
      update: {
        activeUsers: { increment: activeUsersCount },
        totalParticipations: { increment: totalParticipationsCount },
      },
      create: {
        date: today,
        newRegistrations: 0,
        activeUsers: activeUsersCount,
        totalParticipations: totalParticipationsCount,
      },
    });
    
    console.log('Daily activity incremented successfully');
  } catch (error) {
    console.error('Error in incrementDailyActivity:', error);
    throw error;
  }
};

/**
 * Получить дату в Москве (00:00:00)
 */
const getMoscowDate = (): Date => {
  const now = new Date();
  const moscowString = now.toLocaleString('en-US', { timeZone: 'Europe/Moscow' });
  const moscowDate = new Date(moscowString);
  
  // Обнуляем время до 00:00:00
  moscowDate.setHours(0, 0, 0, 0);
  
  return moscowDate;
};

/**
 * Получить текущее время в Москве
 */
export const getMoscowNow = (): Date => {
  const moscowString = new Date().toLocaleString('en-US', { timeZone: 'Europe/Moscow' });
  return new Date(moscowString);
};

/**
 * Получить начало дня по Москве для заданной даты
 */
export const getMoscowStartOfDay = (date: Date): Date => {
  const moscowString = date.toLocaleString('en-US', { timeZone: 'Europe/Moscow' });
  const moscowDate = new Date(moscowString);
  moscowDate.setHours(0, 0, 0, 0);
  return moscowDate;
};

/**
 * Получить конец дня по Москве для заданной даты
 */
export const getMoscowEndOfDay = (date: Date): Date => {
  const moscowString = date.toLocaleString('en-US', { timeZone: 'Europe/Moscow' });
  const moscowDate = new Date(moscowString);
  moscowDate.setHours(23, 59, 59, 999);
  return moscowDate;
};

/**
 * Получить начало недели по Москве (понедельник)
 */
export const getMoscowStartOfWeek = (date: Date): Date => {
  const startOfDay = getMoscowStartOfDay(date);
  const day = startOfDay.getDay(); // 0 = Sunday, 1 = Monday
  const diff = day === 0 ? -6 : 1 - day; // Adjust to Monday
  const monday = new Date(startOfDay);
  monday.setDate(startOfDay.getDate() + diff);
  monday.setHours(0, 0, 0, 0);
  return monday;
};

/**
 * Получить конец недели по Москве (воскресенье)
 */
export const getMoscowEndOfWeek = (date: Date): Date => {
  const startOfWeek = getMoscowStartOfWeek(date);
  const sunday = new Date(startOfWeek);
  sunday.setDate(startOfWeek.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);
  return sunday;
};

/**
 * Получить начало месяца по Москве
 */
export const getMoscowStartOfMonth = (date: Date): Date => {
  const startOfDay = getMoscowStartOfDay(date);
  return new Date(startOfDay.getFullYear(), startOfDay.getMonth(), 1);
};

/**
 * Получить конец месяца по Москве
 */
export const getMoscowEndOfMonth = (date: Date): Date => {
  const startOfMonth = getMoscowStartOfMonth(date);
  const endOfMonth = new Date(startOfMonth);
  endOfMonth.setMonth(endOfMonth.getMonth() + 1);
  endOfMonth.setDate(0); // Last day of current month
  endOfMonth.setHours(23, 59, 59, 999);
  return endOfMonth;
};
