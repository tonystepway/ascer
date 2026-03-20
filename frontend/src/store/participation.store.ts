import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import axios from 'axios';
import { MOCK_MODE } from '../lib/mocks';
import { useMockStatsStore } from '../store/mockStatsStore';
import { useUserStore } from '../store/user.store';

const API_URL = '/api';

interface ParticipationState {
  // Map: giveawayId -> timestamp участия
  participatedGiveaways: Record<string, string>;

  // Actions
  markParticipated: (giveawayId: string) => Promise<boolean>;
  isParticipated: (giveawayId: string) => boolean;
  clearParticipations: () => void;
  syncParticipation: (giveawayId: string) => Promise<boolean>;
}

export const useParticipationStore = create<ParticipationState>()(
  persist(
    (set, get) => ({
      participatedGiveaways: {},

      markParticipated: async (giveawayId) => {
        const token = localStorage.getItem('auth_token');
        const userStore = useUserStore.getState();
        const user = userStore.user;
        
        // Если нет токена или mock-режим, просто сохраняем локально
        if (!token || MOCK_MODE) {
          set((state) => ({
            participatedGiveaways: {
              ...state.participatedGiveaways,
              [giveawayId]: new Date().toISOString(),
            },
          }));
          
          // Трекинг для статистики в mock-режиме
          if (MOCK_MODE && user) {
            const mockStatsStore = useMockStatsStore.getState();
            mockStatsStore.addParticipation({
              id: `participation-${Date.now()}`,
              userId: user.id,
              giveawayId,
              createdAt: new Date().toISOString(),
            });
          }
          
          return true;
        }

        // Отправляем на backend (только если не mock-режим)
        try {
          const response = await axios.post(
            `${API_URL}/stats/participate`,
            { giveawayId },
            {
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
              },
            }
          );

          if (response.data.success) {
            set((state) => ({
              participatedGiveaways: {
                ...state.participatedGiveaways,
                [giveawayId]: new Date().toISOString(),
              },
            }));
            return true;
          }

          return false;
        } catch (error: any) {
          if (error.response?.status === 409) {
            // Уже участвует
            set((state) => ({
              participatedGiveaways: {
                ...state.participatedGiveaways,
                [giveawayId]: new Date().toISOString(),
              },
            }));
            return true;
          }
          
          console.error('Track participation error:', error);
          // Всё равно сохраняем локально
          set((state) => ({
            participatedGiveaways: {
              ...state.participatedGiveaways,
              [giveawayId]: new Date().toISOString(),
            },
          }));
          return true;
        }
      },

      isParticipated: (giveawayId) => {
        const state = get();
        return giveawayId in state.participatedGiveaways;
      },

      clearParticipations: () => {
        set({ participatedGiveaways: {} });
      },

      syncParticipation: async (giveawayId) => {
        // В mock-режиме не синхронизируем
        if (MOCK_MODE) {
          return false;
        }

        const token = localStorage.getItem('auth_token');

        if (!token) {
          return false;
        }

        try {
          await axios.post(
            `${API_URL}/stats/participate`,
            { giveawayId },
            {
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
              },
            }
          );
          return true;
        } catch (error) {
          console.error('Sync participation error:', error);
          return false;
        }
      },
    }),
    {
      name: 'participation-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
