import { useCallback } from 'react';
import axios from 'axios';

const API_URL = '/api';

/**
 * Хук для трекинга участия пользователя в розыгрышах
 * Отправляет данные на backend при клике на "Участвовать"
 */
export const useParticipationTrack = () => {
  /**
   * Отправить участие в розыгрыше на backend
   * @param giveawayId - ID розыгрыша
   * @returns Promise<{ success: boolean; alreadyParticipated?: boolean }>
   */
  const trackParticipation = useCallback(async (giveawayId: string): Promise<{
    success: boolean;
    alreadyParticipated?: boolean;
  }> => {
    const token = localStorage.getItem('auth_token');
    
    if (!token) {
      // Пользователь не авторизован, не трекаем
      return { success: false };
    }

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

      return {
        success: response.data.success,
        alreadyParticipated: response.data.alreadyParticipated || false,
      };
    } catch (error: any) {
      if (error.response?.status === 409) {
        // Пользователь уже участвует
        return {
          success: false,
          alreadyParticipated: true,
        };
      }
      
      console.error('Track participation error:', error);
      return { success: false };
    }
  }, []);

  return { trackParticipation };
};
