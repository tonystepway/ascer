import React from 'react';
import { Filter, SortAsc } from 'lucide-react';
import { Button } from './Button';
import type { Category } from '../types';

const categories: Category[] = [
  'Все',
  'ВКонтакте',
  'Telegram',
  'YouTube',
  'TikTok',
  'Twitch',
  'Другое',
];

interface FilterBarProps {
  selectedCategory: Category;
  onCategoryChange: (category: Category) => void;
  sortBy: 'date' | 'popular';
  onSortChange: (sort: 'date' | 'popular') => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  selectedCategory,
  onCategoryChange,
  sortBy,
  onSortChange,
}) => {
  return (
    <div className="flex flex-col sm:flex-row gap-4 mb-6">
      <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0">
        <Filter className="w-5 h-5 text-ios-muted flex-shrink-0" />
        <div className="flex gap-2">
          {categories.map((category) => (
            <Button
              key={category}
              variant={selectedCategory === category ? 'primary' : 'glass'}
              size="sm"
              onClick={() => onCategoryChange(category)}
              className="whitespace-nowrap"
            >
              {category}
            </Button>
          ))}
        </div>
      </div>
      
      <div className="flex items-center gap-2 sm:ml-auto">
        <SortAsc className="w-5 h-5 text-ios-muted" />
        <Button
          variant={sortBy === 'date' ? 'secondary' : 'glass'}
          size="sm"
          onClick={() => onSortChange('date')}
        >
          По дате
        </Button>
        <Button
          variant={sortBy === 'popular' ? 'secondary' : 'glass'}
          size="sm"
          onClick={() => onSortChange('popular')}
        >
          Популярные
        </Button>
      </div>
    </div>
  );
};
