import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Calendar, ExternalLink, Clock, ArrowLeft, Building, Check } from 'lucide-react';
import { Button } from '../components/Button';
import { LoadingPage } from '../components/LoadingSpinner';
import { giveawaysApi } from '../lib/api';
import type { Giveaway } from '../types';
import { format } from 'date-fns';
import { useUserAuth } from '../hooks/useUserAuth';
import { useParticipationStore } from '../store/participation.store';

export const GiveawayDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [giveaway, setGiveaway] = useState<Giveaway | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const { isAuthenticated } = useUserAuth();
  const { isParticipated, markParticipated } = useParticipationStore();
  
  // Проверка на мобильное устройство
  const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
  
  const isParticipatedGiveaway = isAuthenticated && id ? isParticipated(id) : false;

  useEffect(() => {
    if (!id) return;

    console.log('GiveawayDetailPage: Loading giveaway with ID:', id);
    
    const fetchGiveaway = async () => {
      try {
        setLoading(true);
        console.log('GiveawayDetailPage: Calling giveawaysApi.getById...');
        const data = await giveawaysApi.getById(id);
        console.log('GiveawayDetailPage: Successfully loaded giveaway:', data.title);
        setGiveaway(data);
      } catch (err: any) {
        // Обработка как Axios ошибок, так и обычных Error
        const errorMessage = err.response?.data?.message || err.message || 'Ошибка загрузки розыгрыша';
        console.error('GiveawayDetailPage: Error loading giveaway:', err);
        console.error('GiveawayDetailPage: Error message:', errorMessage);
        setError(errorMessage);
      } finally {
        setLoading(false);
        console.log('GiveawayDetailPage: Loading finished');
      }
    };

    fetchGiveaway();
  }, [id]);

  if (loading) {
    return <LoadingPage message="Загрузка розыгрыша..." />;
  }

  if (error || !giveaway) {
    return (
      <div className="min-h-screen bg-ios-bg flex items-center justify-center">
        <div className="text-center">
          <p className="text-ios-red mb-4">{error || 'Розыгрыш не найден'}</p>
          <Button onClick={() => navigate('/')}>На главную</Button>
        </div>
      </div>
    );
  }

  const isEnded = new Date(giveaway.endDate).getTime() < Date.now();
  const isEndingSoon = !isEnded && new Date(giveaway.endDate).getTime() - Date.now() < 3 * 24 * 60 * 60 * 1000;

  return (
    <div className="min-h-screen bg-ios-bg">
      {/* Header */}
      <header className="glass-light border-b border-white/10 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <Button
            variant="glass"
            size="sm"
            icon={ArrowLeft}
            onClick={() => navigate('/')}
          >
            Назад
          </Button>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="glass rounded-ios-lg overflow-hidden">
          {/* Image */}
          <div className="relative">
            <img
              src={giveaway.imageUrl}
              alt={giveaway.title}
              className="w-full h-64 sm:h-96 object-cover"
            />
            
            {isEnded && (
              <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center">
                <span className="text-white font-bold text-2xl">Розыгрыш завершён</span>
              </div>
            )}
            
            {isEndingSoon && !isEnded && (
              <div className="absolute top-4 right-4 bg-ios-red/90 backdrop-blur-sm px-3 py-2 rounded-ios-lg flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span className="font-medium">Заканчивается скоро</span>
              </div>
            )}
          </div>

          {/* Content */}
          <div className="p-6">
            <h1 className="text-2xl sm:text-3xl font-bold text-white mb-4">
              {giveaway.title}
            </h1>

            <div className="flex flex-wrap gap-4 mb-6">
              <div className="flex items-center gap-2 text-ios-muted">
                <Calendar className="w-5 h-5" />
                <span>
                  До {format(new Date(giveaway.endDate), 'dd MMMM yyyy')}
                </span>
              </div>
              
              <div className="flex items-center gap-2 text-ios-muted">
                <Building className="w-5 h-5" />
                <span>{giveaway.organizer}</span>
              </div>
              
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 bg-ios-blue/20 text-ios-blue rounded-full text-sm">
                  {giveaway.category}
                </span>
              </div>
            </div>

            <div className="prose prose-invert max-w-none mb-6">
              <p className="text-white/90 whitespace-pre-line">
                {giveaway.description}
              </p>
            </div>

            {!isEnded ? (
              <Button
                variant={isParticipatedGiveaway ? 'success' : 'primary'}
                size="lg"
                fullWidth
                icon={isParticipatedGiveaway ? Check : ExternalLink}
                onClick={async () => {
                  // Если пользователь не авторизован, перенаправляем на страницу авторизации
                  if (!isAuthenticated) {
                    navigate('/auth');
                    return;
                  }

                  // Если ещё не участвовал, отмечаем участие
                  if (!isParticipatedGiveaway && id) {
                    await markParticipated(id);
                  }

                  // Переход по ссылке розыгрыша
                  if (isMobile) {
                    window.location.href = giveaway.link;
                  } else {
                    window.open(giveaway.link, '_blank');
                  }
                }}
                className="mb-4"
              >
                {isParticipatedGiveaway ? 'Вы участвуете' : 'Участвовать в розыгрыше'}
              </Button>
            ) : (
              <Button
                variant="secondary"
                size="lg"
                fullWidth
                disabled
                className="mb-4"
              >
                Розыгрыш завершён
              </Button>
            )}

            <p className="text-xs text-ios-muted text-center">
              Вы перейдёте на внешнюю страницу для участия
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};
