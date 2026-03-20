import React from 'react';
import { Calendar, ExternalLink, Clock, Star, Check } from 'lucide-react';
import { CardImage, CardTitle, CardDescription } from './Card';
import { Button } from './Button';
import type { Giveaway } from '../types';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';
import { useUserAuth } from '../hooks/useUserAuth';
import { useParticipationStore } from '../store/participation.store';

interface GiveawayCardProps {
  giveaway: Giveaway;
  onClick: (id: string) => void;
}

export const GiveawayCard: React.FC<GiveawayCardProps> = ({ giveaway, onClick }) => {
  const { isAuthenticated } = useUserAuth();
  const { isParticipated } = useParticipationStore();
  const isParticipatedGiveaway = isAuthenticated && isParticipated(giveaway.id);
  const isEndingSoon = new Date(giveaway.endDate).getTime() - Date.now() < 3 * 24 * 60 * 60 * 1000;
  const isPremium = giveaway.giveawayCategory === 'Premium';
  const isVIP = giveaway.giveawayCategory === 'VIP';
  const isStandard = giveaway.giveawayCategory === 'Standard';
  const hasHighlight = isPremium || isVIP || isStandard;
  const timeLeft = formatDistanceToNow(new Date(giveaway.endDate), {
    locale: ru,
    addSuffix: true
  });

  // Цвета для категорий (Premium - фиолетовый, VIP - жёлтый, Standard - синий)
  const premiumColor = '#BF5AF2';
  const vipColor = '#FFD60A';
  const standardColor = '#0A84FF';
  const accentColor = isPremium ? premiumColor : isVIP ? vipColor : isStandard ? standardColor : '';

  return (
    <div
      onClick={() => onClick(giveaway.id)}
      className={`relative rounded-ios-lg overflow-hidden transition-all duration-300 ${
        hasHighlight
          ? isPremium ? 'shadow-premium hover:shadow-premium-glow' 
            : isVIP ? 'shadow-vip hover:shadow-vip-glow' 
            : 'shadow-standard hover:shadow-standard-glow'
          : 'glass hover:bg-white/10'
      } cursor-pointer group`}
      style={hasHighlight ? {
        borderRadius: '16px',
        border: `2px solid ${accentColor}80`,
        boxShadow: `0 0 20px ${accentColor}60, 0 0 40px ${accentColor}40, 0 0 80px ${accentColor}20, inset 0 0 30px ${accentColor}10`
      } : undefined}
    >
      {hasHighlight && (
        <>
          {/* Неоновое внешнее свечение */}
          <div className={`absolute -inset-1 rounded-ios-lg bg-gradient-to-br opacity-40 blur-xl group-hover:opacity-60 transition-opacity duration-300 animate-pulse pointer-events-none ${
            isPremium ? 'from-[#BF5AF2] via-purple-400 to-[#BF5AF2]' 
            : isVIP ? 'from-[#FFD60A] via-yellow-300 to-[#FFD60A]' 
            : 'from-[#0A84FF] via-blue-300 to-[#0A84FF]'
          }`} style={{ borderRadius: '16px' }} />
          {/* Внутреннее свечение */}
          <div className={`absolute inset-0 rounded-ios-lg bg-gradient-to-br pointer-events-none z-0 ${
            isPremium ? 'from-[#BF5AF2]/20 via-purple-300/10 to-transparent' 
            : isVIP ? 'from-[#FFD60A]/20 via-yellow-300/10 to-transparent' 
            : 'from-[#0A84FF]/20 via-blue-300/10 to-transparent'
          }`} style={{ borderRadius: '16px' }} />
          {/* Пульсирующая неоновая рамка */}
          <div className={`absolute -inset-0.5 bg-gradient-to-r rounded-ios-lg blur-sm opacity-70 group-hover:opacity-100 transition-opacity duration-300 animate-[pulse_2s_ease-in-out_infinite] pointer-events-none ${
            isPremium ? 'from-[#BF5AF2] via-purple-300 to-[#BF5AF2]' 
            : isVIP ? 'from-[#FFD60A] via-yellow-300 to-[#FFD60A]' 
            : 'from-[#0A84FF] via-blue-300 to-[#0A84FF]'
          }`} style={{ borderRadius: '16px' }} />
        </>
      )}

      <div className={`relative z-10 ${hasHighlight ? 'bg-ios-card/90 backdrop-blur-xl' : ''}`} style={{ borderRadius: '16px' }}>
        {hasHighlight && (
          <div className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r z-20 shadow-premium-neon ${
            isPremium ? 'from-[#BF5AF2] via-purple-300 to-[#BF5AF2]' 
            : isVIP ? 'from-[#FFD60A] via-yellow-300 to-[#FFD60A]' 
            : 'from-[#0A84FF] via-blue-300 to-[#0A84FF]'
          }`} style={{ borderRadius: '16px 16px 0 0' }} />
        )}

        <div className="relative overflow-hidden" style={{ borderRadius: '16px 16px 0 0' }}>
          <CardImage
            src={giveaway.imageUrl}
            alt={giveaway.title}
            className="group-hover:scale-105 transition-transform duration-300"
          />

          {hasHighlight && (
            <div className={`absolute top-2 left-2 backdrop-blur-sm px-4 py-2 rounded-ios text-xs font-bold flex items-center gap-1.5 z-10 shadow-lg ${
              isPremium
                ? 'bg-gradient-to-r from-[#BF5AF2] via-purple-400 to-[#BF5AF2] shadow-[#BF5AF2]/50 text-white'
                : isVIP
                ? 'bg-gradient-to-r from-[#FFD60A] via-yellow-400 to-[#FFD60A] shadow-[#FFD60A]/50 text-black'
                : 'bg-gradient-to-r from-[#0A84FF] via-blue-400 to-[#0A84FF] shadow-[#0A84FF]/50 text-white'
            }`}>
              <Star className="w-4 h-4 fill-current animate-pulse" />
              {isPremium ? 'PREMIUM' : isVIP ? 'VIP' : 'STANDARD'}
            </div>
          )}

          {isEndingSoon && giveaway.isActive && !hasHighlight && (
            <div className="absolute top-2 right-2 bg-ios-red/90 backdrop-blur-sm px-2 py-1 rounded-ios text-xs font-medium flex items-center gap-1">
              <Clock className="w-3 h-3" />
              Скоро закончится
            </div>
          )}
          {!giveaway.isActive && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center">
              <span className="text-white font-semibold text-lg">Завершён</span>
            </div>
          )}
        </div>

        <div className="p-4">
          <div className="flex items-start justify-between gap-2 mb-2">
            <CardTitle className={`line-clamp-1 ${
              isPremium ? 'text-[#BF5AF2] drop-shadow-[0_0_8px_rgba(191,90,242,0.8)]' :
              isVIP ? 'text-[#FFD60A] drop-shadow-[0_0_8px_rgba(255,214,10,0.8)]' :
              isStandard ? 'text-[#0A84FF] drop-shadow-[0_0_8px_rgba(10,132,255,0.8)]' : ''
            }`}>
              {giveaway.title}
            </CardTitle>
          </div>

          <CardDescription className="mb-3 line-clamp-2">
            {giveaway.description}
          </CardDescription>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-ios-muted text-xs">
              <Calendar className="w-3.5 h-3.5" />
              <span>{timeLeft}</span>
            </div>

            <Button
              variant={isParticipatedGiveaway ? 'success' : hasHighlight ? 'primary' : 'glass'}
              size="sm"
              icon={isParticipatedGiveaway ? Check : ExternalLink}
              onClick={(e) => {
                e.stopPropagation();
                // Просто открываем модальное окно, markParticipated вызовется в модалке
                onClick(giveaway.id);
              }}
            >
              {isParticipatedGiveaway ? 'Участвуете' : 'Участвовать'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
