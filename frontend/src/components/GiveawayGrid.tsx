import React from 'react';
import { GiveawayCard } from './GiveawayCard';
import { LoadingSpinner } from './LoadingSpinner';
import { useNavigate } from 'react-router-dom';
import type { Giveaway } from '../types';

interface GiveawayGridProps {
  giveaways: Giveaway[];
  loading?: boolean;
  emptyMessage?: string;
}

export const GiveawayGrid: React.FC<GiveawayGridProps> = ({
  giveaways,
  loading = false,
  emptyMessage = 'Розыгрышей пока нет',
}) => {
  const navigate = useNavigate();

  const handleCardClick = (id: string) => {
    navigate(`/giveaway/${id}`);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (giveaways.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="text-ios-muted text-lg">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {giveaways.map((giveaway) => (
        <GiveawayCard
          key={giveaway.id}
          giveaway={giveaway}
          onClick={handleCardClick}
        />
      ))}
    </div>
  );
};
