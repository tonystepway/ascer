import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

// Интерфейсы для статистики
export interface MockDailyStats {
  date: string; // YYYY-MM-DD
  newRegistrations: number;
  activeUsers: number;
  totalParticipations: number;
}

export interface MockParticipation {
  id: string;
  userId: string;
  giveawayId: string;
  createdAt: string;
}

export interface MockUser {
  id: string;
  publicId: string;
  createdAt: string;
}

interface MockStatsState {
  // Данные для статистики
  users: MockUser[];
  participations: MockParticipation[];
  dailyStats: MockDailyStats[];
  
  // Actions
  addUser: (user: MockUser) => void;
  addParticipation: (participation: MockParticipation) => void;
  getDashboard: () => {
    totalUsers: number;
    totalGiveaways: number;
    totalParticipations: number;
    todayStats: {
      newRegistrations: number;
      activeUsers: number;
      conversionRate: number;
    };
  };
  getRegistrations: (period: 'day' | 'week' | 'month') => {
    newUsersCount: number;
    dailyStats: Array<{ date: string; newRegistrations: number }>;
  };
  getActiveUsers: (period: 'day' | 'week' | 'month') => {
    uniqueActiveUsers: number;
    totalParticipations: number;
    dailyStats: Array<{ date: string; activeUsers: number; totalParticipations: number }>;
  };
  getGiveawayParticipants: (giveawayId: string) => {
    uniqueParticipants: number;
    participants: Array<{ userId: string; publicId: string; participatedAt: string }>;
  };
  getDailyStats: (from: string, to: string) => MockDailyStats[];
  getTopGiveaways: (limit?: number) => Array<{
    giveawayId: string;
    title: string;
    isActive: boolean;
    uniqueParticipants: number;
  }>;
  clearAll: () => void;
}

// Получить текущую дату в формате YYYY-MM-DD (МСК)
const getMoscowDate = (): string => {
  const now = new Date();
  const moscowString = now.toLocaleString('en-US', { timeZone: 'Europe/Moscow' });
  const moscowDate = new Date(moscowString);
  return moscowDate.toISOString().split('T')[0];
};

// Получить начало периода
const getPeriodStart = (period: 'day' | 'week' | 'month'): string => {
  const now = new Date();
  const moscowString = now.toLocaleString('en-US', { timeZone: 'Europe/Moscow' });
  const moscowDate = new Date(moscowString);
  
  if (period === 'day') {
    return moscowDate.toISOString().split('T')[0];
  } else if (period === 'week') {
    const dayOfWeek = moscowDate.getDay(); // 0 = Sunday, 1 = Monday
    const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek; // Adjust to Monday
    moscowDate.setDate(moscowDate.getDate() + diff);
    return moscowDate.toISOString().split('T')[0];
  } else { // month
    return `${moscowDate.getFullYear()}-${String(moscowDate.getMonth() + 1).padStart(2, '0')}-01`;
  }
};

export const useMockStatsStore = create<MockStatsState>()(
  persist(
    (set, get) => ({
      users: [],
      participations: [],
      dailyStats: [],
      
      addUser: (user) => {
        set((state) => {
          // Проверяем, есть ли уже такой пользователь
          const exists = state.users.find(u => u.id === user.id);
          if (exists) return state;
          
          const newUsers = [...state.users, user];
          
          // Обновляем дневную статистику
          const today = getMoscowDate();
          const existingDayStats = state.dailyStats.find(d => d.date === today);
          
          let newDailyStats;
          if (existingDayStats) {
            newDailyStats = state.dailyStats.map(d =>
              d.date === today
                ? { ...d, newRegistrations: d.newRegistrations + 1 }
                : d
            );
          } else {
            newDailyStats = [
              ...state.dailyStats,
              {
                date: today,
                newRegistrations: 1,
                activeUsers: 0,
                totalParticipations: 0,
              },
            ];
          }
          
          return {
            users: newUsers,
            dailyStats: newDailyStats,
          };
        });
      },
      
      addParticipation: (participation) => {
        set((state) => {
          // Проверяем, есть ли уже такое участие
          const exists = state.participations.find(
            p => p.userId === participation.userId && p.giveawayId === participation.giveawayId
          );
          if (exists) return state;
          
          const newParticipations = [...state.participations, participation];
          
          // Обновляем дневную статистику
          const today = getMoscowDate();
          const existingDayStats = state.dailyStats.find(d => d.date === today);
          
          // Считаем уникальных пользователей за сегодня
          const todayParticipations = newParticipations.filter(p =>
            p.createdAt.startsWith(today)
          );
          const uniqueUsersToday = new Set(todayParticipations.map(p => p.userId)).size;
          
          let newDailyStats;
          if (existingDayStats) {
            newDailyStats = state.dailyStats.map(d =>
              d.date === today
                ? {
                    ...d,
                    activeUsers: uniqueUsersToday,
                    totalParticipations: d.totalParticipations + 1,
                  }
                : d
            );
          } else {
            newDailyStats = [
              ...state.dailyStats,
              {
                date: today,
                newRegistrations: 0,
                activeUsers: uniqueUsersToday,
                totalParticipations: 1,
              },
            ];
          }
          
          return {
            participations: newParticipations,
            dailyStats: newDailyStats,
          };
        });
      },
      
      getDashboard: () => {
        const state = get();
        const today = getMoscowDate();
        const todayStats = state.dailyStats.find(d => d.date === today);
        
        // Считаем активные розыгрыши (уникальные giveawayId из participations)
        const uniqueGiveawayIds = new Set(state.participations.map(p => p.giveawayId));
        
        const todayActiveUsers = todayStats?.activeUsers || 0;
        const todayRegistrations = todayStats?.newRegistrations || 0;
        const conversionRate = todayRegistrations > 0
          ? Math.round((todayActiveUsers / todayRegistrations) * 10000) / 100
          : 0;
        
        return {
          totalUsers: state.users.length,
          totalGiveaways: uniqueGiveawayIds.size,
          totalParticipations: state.participations.length,
          todayStats: {
            newRegistrations: todayRegistrations,
            activeUsers: todayActiveUsers,
            conversionRate,
          },
        };
      },
      
      getRegistrations: (period: 'day' | 'week' | 'month') => {
        const state = get();
        const periodStart = getPeriodStart(period);
        
        // Фильтруем пользователей за период
        const usersInPeriod = state.users.filter(u =>
          u.createdAt >= periodStart
        );
        
        // Фильтруем daily stats за период
        const dailyStatsInPeriod = state.dailyStats
          .filter(d => d.date >= periodStart)
          .map(d => ({
            date: d.date,
            newRegistrations: d.newRegistrations,
          }));
        
        return {
          newUsersCount: usersInPeriod.length,
          dailyStats: dailyStatsInPeriod,
        };
      },
      
      getActiveUsers: (period: 'day' | 'week' | 'month') => {
        const state = get();
        const periodStart = getPeriodStart(period);
        
        // Фильтруем участия за период
        const participationsInPeriod = state.participations.filter(p =>
          p.createdAt >= periodStart
        );
        
        // Уникальные активные пользователи
        const uniqueUserIds = new Set(participationsInPeriod.map(p => p.userId));
        
        // Daily stats за период
        const dailyStatsInPeriod = state.dailyStats
          .filter(d => d.date >= periodStart)
          .map(d => ({
            date: d.date,
            activeUsers: d.activeUsers,
            totalParticipations: d.totalParticipations,
          }));
        
        return {
          uniqueActiveUsers: uniqueUserIds.size,
          totalParticipations: participationsInPeriod.length,
          dailyStats: dailyStatsInPeriod,
        };
      },
      
      getGiveawayParticipants: (giveawayId: string) => {
        const state = get();
        
        const participations = state.participations.filter(
          p => p.giveawayId === giveawayId
        );
        
        const uniqueUserIds = new Set(participations.map(p => p.userId));
        
        const participants = participations.map(p => {
          const user = state.users.find(u => u.id === p.userId);
          return {
            userId: p.userId,
            publicId: user?.publicId || 'Unknown',
            participatedAt: p.createdAt,
          };
        });
        
        return {
          uniqueParticipants: uniqueUserIds.size,
          participants,
        };
      },
      
      getDailyStats: (from: string, to: string) => {
        const state = get();
        return state.dailyStats.filter(
          d => d.date >= from && d.date <= to
        );
      },
      
      getTopGiveaways: (limit = 10) => {
        const state = get();
        
        // Группируем участия по giveawayId
        const giveawayCounts = new Map<string, number>();
        state.participations.forEach(p => {
          giveawayCounts.set(
            p.giveawayId,
            (giveawayCounts.get(p.giveawayId) || 0) + 1
          );
        });
        
        // Сортируем по количеству участников
        const sorted = Array.from(giveawayCounts.entries())
          .sort((a, b) => b[1] - a[1])
          .slice(0, limit);
        
        // Возвращаем с деталями (заглушки для title и isActive)
        return sorted.map(([giveawayId, count]) => ({
          giveawayId,
          title: `Giveaway ${giveawayId.slice(0, 8)}...`,
          isActive: true,
          uniqueParticipants: count,
        }));
      },
      
      clearAll: () => {
        set({
          users: [],
          participations: [],
          dailyStats: [],
        });
      },
    }),
    {
      name: 'mock-stats-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        users: state.users,
        participations: state.participations,
        dailyStats: state.dailyStats,
      }),
    }
  )
);
