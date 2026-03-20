import React from 'react';
import { Trophy } from 'lucide-react';

interface TopGiveawaysProps {
  giveaways: Array<{
    giveawayId: string;
    title: string;
    isActive: boolean;
    uniqueParticipants: number;
  }>;
}

export const TopGiveaways: React.FC<TopGiveawaysProps> = ({ giveaways }) => {
  if (!giveaways || giveaways.length === 0) {
    return null;
  }

  return (
    <div className="bg-[#1C1C1E] rounded-2xl p-6 border border-white/10">
      <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <Trophy className="text-[#FF9F0A]" size={20} />
        🔥 Топ розыгрышей по участникам
      </h2>

      <div className="space-y-3">
        {giveaways.slice(0, 10).map((giveaway, index) => (
          <div
            key={giveaway.giveawayId}
            className="flex items-center justify-between p-4 bg-[#2C2C2E]/50 rounded-xl border border-white/5"
          >
            <div className="flex items-center gap-4">
              {/* Место в топе */}
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                index === 0 ? 'bg-[#FFD700] text-black' :
                index === 1 ? 'bg-[#C0C0C0] text-black' :
                index === 2 ? 'bg-[#CD7F32] text-black' :
                'bg-[#3A3A3C] text-white/60'
              }`}>
                {index + 1}
              </div>

              {/* Информация */}
              <div>
                <p className="text-white font-medium">{giveaway.title}</p>
                <p className={`text-xs ${giveaway.isActive ? 'text-[#30D158]' : 'text-white/40'}`}>
                  {giveaway.isActive ? 'Активен' : 'Архив'}
                </p>
              </div>
            </div>

            {/* Количество участников */}
            <div className="text-right">
              <p className="text-2xl font-bold text-[#0A84FF]">
                {giveaway.uniqueParticipants}
              </p>
              <p className="text-white/40 text-xs">участников</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
