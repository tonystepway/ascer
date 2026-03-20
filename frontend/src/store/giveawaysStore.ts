import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { giveawaysApi } from '../lib/api';
import type { Giveaway, Category } from '../types';

// Время жизни кэша (5 минут)
const CACHE_TTL = 5 * 60 * 1000;

interface GiveawaysState {
  giveaways: Giveaway[];
  loading: boolean;
  error: string | null;
  selectedCategory: Category;
  searchQuery: string;
  sortBy: 'date' | 'popular';
  lastFetched: number | null; // Время последней загрузки

  setCategory: (category: Category) => void;
  setSearchQuery: (query: string) => void;
  setSortBy: (sortBy: 'date' | 'popular') => void;
  fetchGiveaways: (forceRefresh?: boolean) => Promise<void>;
  clearError: () => void;
  clearCache: () => void;
  invalidateCache: () => void;
}

// Кастомное хранилище с проверкой TTL
const createCacheStorage = () => {
  const baseStorage = createJSONStorage<GiveawaysState>(() => localStorage);
  
  return {
    getItem: (name: string) => {
      const stored = baseStorage?.getItem(name);
      if (!stored) return null;
      
      const parsed = typeof stored === 'string' ? JSON.parse(stored) : stored;
      const state = parsed.state;
      
      // Проверяем, не устарел ли кэш
      if (state.lastFetched && Date.now() - state.lastFetched > CACHE_TTL) {
        console.log('Кэш устарел, загружаем заново');
        return null;
      }
      
      return parsed;
    },
    setItem: (name: string, value: any) => baseStorage?.setItem(name, value),
    removeItem: (name: string) => baseStorage?.removeItem(name),
  };
};

export const useGiveawaysStore = create<GiveawaysState>()(
  persist(
    (set, get) => ({
      giveaways: [],
      loading: false,
      error: null,
      selectedCategory: 'Все',
      searchQuery: '',
      sortBy: 'date',
      lastFetched: null,

      setCategory: (category: Category) => {
        set({ selectedCategory: category });
        get().fetchGiveaways();
      },

      setSearchQuery: (query: string) => {
        set({ searchQuery: query });
      },

      setSortBy: (sortBy: 'date' | 'popular') => {
        set({ sortBy });
        get().fetchGiveaways();
      },

      fetchGiveaways: async (forceRefresh = false) => {
        try {
          const { lastFetched } = get();
          
          // Если есть свежий кэш и не требуется принудительное обновление
          if (!forceRefresh && lastFetched && Date.now() - lastFetched < CACHE_TTL) {
            console.log('Используем кэш розыгрышей');
            return;
          }
          
          set({ loading: true, error: null });
          const { selectedCategory, searchQuery, sortBy } = get();

          const data = await giveawaysApi.getAll(
            selectedCategory !== 'Все' ? selectedCategory : undefined,
            searchQuery || undefined,
            sortBy
          );

          set({ 
            giveaways: data, 
            loading: false,
            lastFetched: Date.now()
          });
        } catch (err: any) {
          set({
            error: err.response?.data?.message || 'Ошибка загрузки розыгрышей',
            loading: false
          });
        }
      },

      clearError: () => set({ error: null }),

      clearCache: () => {
        set({
          giveaways: [],
          lastFetched: null,
        });
      },

      // Инвалидация кэша (для использования после CRUD операций)
      invalidateCache: () => {
        set({ lastFetched: null });
        // Принудительная перезагрузка данных
        get().fetchGiveaways(true);
      },
    }),
    {
      name: 'giveaways-storage',
      storage: createCacheStorage(),
      partialize: (state) => ({
        giveaways: state.giveaways,
        lastFetched: state.lastFetched,
        selectedCategory: state.selectedCategory,
        searchQuery: state.searchQuery,
        sortBy: state.sortBy,
      }),
    }
  )
);
