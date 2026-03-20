import React, { useEffect } from 'react';
import { Header } from '../components/Header';
import { FilterBar } from '../components/FilterBar';
import { GiveawayGrid } from '../components/GiveawayGrid';
import { useGiveawaysStore } from '../store/giveawaysStore';
import { ToastContainer } from '../components/Toast';
import type { Category } from '../types';

export const HomePage: React.FC = () => {
  const {
    giveaways,
    loading,
    error,
    selectedCategory,
    searchQuery,
    sortBy,
    setCategory,
    setSortBy,
    fetchGiveaways,
    clearError,
  } = useGiveawaysStore();

  useEffect(() => {
    fetchGiveaways();
  }, []);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchGiveaways();
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery, selectedCategory, sortBy]);

  const handleCategoryChange = (category: Category) => {
    setCategory(category);
  };

  const handleSortChange = (sort: 'date' | 'popular') => {
    setSortBy(sort);
  };

  return (
    <div className="min-h-screen bg-ios-bg">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 py-8">
        <FilterBar
          selectedCategory={selectedCategory}
          onCategoryChange={handleCategoryChange}
          sortBy={sortBy}
          onSortChange={handleSortChange}
        />
        
        {error && (
          <div className="mb-6 p-4 bg-ios-red/20 border border-ios-red/50 rounded-ios-lg">
            <p className="text-ios-red">{error}</p>
            <button
              onClick={() => {
                clearError();
                fetchGiveaways();
              }}
              className="mt-2 text-sm text-ios-blue hover:underline"
            >
              Попробовать снова
            </button>
          </div>
        )}
        
        <GiveawayGrid
          giveaways={giveaways}
          loading={loading}
          emptyMessage="Розыгрышей пока нет"
        />
      </main>
      
      <ToastContainer toasts={[]} onRemove={() => {}} />
    </div>
  );
};
