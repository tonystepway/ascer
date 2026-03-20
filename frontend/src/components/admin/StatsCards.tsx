import React from 'react';
import { Users, Gift, MousePointer, TrendingUp } from 'lucide-react';

interface StatsCardsProps {
  data: {
    totalUsers: number;
    totalGiveaways: number;
    totalParticipations: number;
    todayStats: {
      newRegistrations: number;
      activeUsers: number;
      conversionRate: number;
    };
  };
}

export const StatsCards: React.FC<StatsCardsProps> = ({ data }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Всего пользователей */}
      <div className="bg-[#1C1C1E] rounded-2xl p-6 border border-white/10">
        <div className="flex items-center justify-between mb-4">
          <div className="w-12 h-12 rounded-full bg-[#0A84FF]/20 flex items-center justify-center">
            <Users size={24} className="text-[#0A84FF]" />
          </div>
        </div>
        <p className="text-white/60 text-sm mb-1">Всего пользователей</p>
        <p className="text-3xl font-bold text-white">{data.totalUsers}</p>
      </div>

      {/* Всего розыгрышей */}
      <div className="bg-[#1C1C1E] rounded-2xl p-6 border border-white/10">
        <div className="flex items-center justify-between mb-4">
          <div className="w-12 h-12 rounded-full bg-[#30D158]/20 flex items-center justify-center">
            <Gift size={24} className="text-[#30D158]" />
          </div>
        </div>
        <p className="text-white/60 text-sm mb-1">Активных розыгрышей</p>
        <p className="text-3xl font-bold text-white">{data.totalGiveaways}</p>
      </div>

      {/* Всего участий */}
      <div className="bg-[#1C1C1E] rounded-2xl p-6 border border-white/10">
        <div className="flex items-center justify-between mb-4">
          <div className="w-12 h-12 rounded-full bg-[#BF5AF2]/20 flex items-center justify-center">
            <MousePointer size={24} className="text-[#BF5AF2]" />
          </div>
        </div>
        <p className="text-white/60 text-sm mb-1">Всего участий</p>
        <p className="text-3xl font-bold text-white">{data.totalParticipations}</p>
      </div>

      {/* Сегодня */}
      <div className="bg-[#1C1C1E] rounded-2xl p-6 border border-white/10">
        <div className="flex items-center justify-between mb-4">
          <div className="w-12 h-12 rounded-full bg-[#FF9F0A]/20 flex items-center justify-center">
            <TrendingUp size={24} className="text-[#FF9F0A]" />
          </div>
        </div>
        <p className="text-white/60 text-sm mb-1">Сегодня</p>
        <div className="space-y-1">
          <p className="text-white font-semibold">
            {data.todayStats.newRegistrations} новых
          </p>
          <p className="text-white/60 text-sm">
            {data.todayStats.activeUsers} активных
          </p>
          <p className="text-[#30D158] text-sm">
            Конверсия: {data.todayStats.conversionRate.toFixed(1)}%
          </p>
        </div>
      </div>
    </div>
  );
};
