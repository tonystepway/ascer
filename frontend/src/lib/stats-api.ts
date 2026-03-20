import axios from 'axios';
import { MOCK_MODE } from './mocks';
import { useMockStatsStore } from '../store/mockStatsStore';

const API_URL = '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Добавляем токен админа к запросам
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Обработка ошибок авторизации
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.log('Stats API: 401 error - returning error to caller');
      // Не удаляем токен и не редиректим — просто возвращаем ошибку
      // Страница сама решит, что делать
    }
    return Promise.reject(error);
  }
);

export interface DashboardData {
  overview: {
    totalUsers: number;
    totalGiveaways: number;
    totalParticipations: number;
    todayStats: {
      newRegistrations: number;
      activeUsers: number;
      conversionRate: number;
    };
  };
  topGiveaways: Array<{
    giveawayId: string;
    title: string;
    isActive: boolean;
    uniqueParticipants: number;
  }>;
}

export interface DailyStat {
  date: string;
  newRegistrations: number;
  activeUsers: number;
  totalParticipations: number;
}

export interface RegistrationsData {
  period: string;
  startDate: string;
  endDate: string;
  newUsersCount: number;
  totalRegistrations: number;
  dailyStats: Array<{
    date: string;
    newRegistrations: number;
  }>;
}

export interface ActiveUsersData {
  period: string;
  startDate: string;
  endDate: string;
  uniqueActiveUsers: number;
  totalParticipations: number;
  dailyStats: Array<{
    date: string;
    activeUsers: number;
    totalParticipations: number;
  }>;
}

export interface GiveawayParticipantsData {
  giveawayId: string;
  uniqueParticipants: number;
  totalParticipations: number;
  firstParticipationDate: string | null;
  participants: Array<{
    userId: string;
    publicId: string;
    participatedAt: string;
  }>;
}

export const statsApi = {
  /**
   * Получить данные для дашборда
   */
  getDashboard: async (): Promise<DashboardData> => {
    if (MOCK_MODE) {
      const mockStatsStore = useMockStatsStore.getState();
      const data = mockStatsStore.getDashboard();
      const topGiveaways = mockStatsStore.getTopGiveaways(10);
      
      return {
        overview: data,
        topGiveaways,
      };
    }
    
    const response = await api.get<DashboardData>('/stats/dashboard');
    return response.data;
  },

  /**
   * Получить статистику регистраций
   */
  getRegistrations: async (period: 'day' | 'week' | 'month'): Promise<RegistrationsData> => {
    if (MOCK_MODE) {
      const mockStatsStore = useMockStatsStore.getState();
      const data = mockStatsStore.getRegistrations(period);
      
      return {
        period,
        startDate: data.dailyStats[0]?.date || new Date().toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0],
        newUsersCount: data.newUsersCount,
        totalRegistrations: data.newUsersCount,
        dailyStats: data.dailyStats,
      };
    }
    
    const response = await api.get<RegistrationsData>(`/stats/registrations?period=${period}`);
    return response.data;
  },

  /**
   * Получить статистику активных пользователей
   */
  getActiveUsers: async (period: 'day' | 'week' | 'month'): Promise<ActiveUsersData> => {
    if (MOCK_MODE) {
      const mockStatsStore = useMockStatsStore.getState();
      const data = mockStatsStore.getActiveUsers(period);
      
      return {
        period,
        startDate: data.dailyStats[0]?.date || new Date().toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0],
        uniqueActiveUsers: data.uniqueActiveUsers,
        totalParticipations: data.totalParticipations,
        dailyStats: data.dailyStats,
      };
    }
    
    const response = await api.get<ActiveUsersData>(`/stats/active-users?period=${period}`);
    return response.data;
  },

  /**
   * Получить участников розыгрыша
   */
  getGiveawayParticipants: async (giveawayId: string): Promise<GiveawayParticipantsData> => {
    if (MOCK_MODE) {
      const mockStatsStore = useMockStatsStore.getState();
      const data = mockStatsStore.getGiveawayParticipants(giveawayId);
      
      return {
        giveawayId,
        uniqueParticipants: data.uniqueParticipants,
        totalParticipations: data.participants.length,
        firstParticipationDate: data.participants[0]?.participatedAt || null,
        participants: data.participants,
      };
    }
    
    const response = await api.get<GiveawayParticipantsData>(`/stats/giveaway/${giveawayId}/participants`);
    return response.data;
  },

  /**
   * Получить дневную статистику за период
   */
  getDailyStats: async (from: string, to: string): Promise<{ stats: DailyStat[] }> => {
    if (MOCK_MODE) {
      const mockStatsStore = useMockStatsStore.getState();
      const stats = mockStatsStore.getDailyStats(from, to);
      
      return { stats };
    }
    
    const response = await api.get<{ stats: DailyStat[] }>(`/stats/daily?from=${from}&to=${to}`);
    return response.data;
  },

  /**
   * Экспорт статистики за месяц (CSV)
   */
  exportStats: (month: string) => {
    if (MOCK_MODE) {
      // Генерация CSV из mock данных
      const mockStatsStore = useMockStatsStore.getState();
      const [year, monthNum] = month.split('-').map(Number);
      const startDate = new Date(year, monthNum - 1, 1);
      const endDate = new Date(year, monthNum, 0);
      
      const from = startDate.toISOString().split('T')[0];
      const to = endDate.toISOString().split('T')[0];
      
      const stats = mockStatsStore.getDailyStats(from, to);
      
      const csvRows = [
        ['Дата', 'Новые регистрации', 'Активные пользователи', 'Всего участий'],
        ...stats.map(stat => [
          stat.date,
          stat.newRegistrations,
          stat.activeUsers,
          stat.totalParticipations,
        ]),
        // Итого
        [
          'Итого',
          stats.reduce((sum, s) => sum + s.newRegistrations, 0),
          stats.reduce((sum, s) => sum + s.activeUsers, 0),
          stats.reduce((sum, s) => sum + s.totalParticipations, 0),
        ],
      ];
      
      const csvContent = csvRows.map(row => row.join(',')).join('\n');
      
      // Скачивание файла
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `stats-${month}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
      
      return;
    }
    
    // Реальный API
    const url = `${API_URL}/stats/export?month=${month}`;
    const token = localStorage.getItem('admin_token');
    
    // Создаём временную ссылку для скачивания
    fetch(url, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    })
      .then(response => {
        if (!response.ok) {
          throw new Error('Ошибка экспорта');
        }
        return response.blob();
      })
      .then(blob => {
        const downloadUrl = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.download = `stats-${month}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(downloadUrl);
      })
      .catch(error => {
        console.error('Export error:', error);
        alert('Ошибка при скачивании статистики');
      });
  },
};
