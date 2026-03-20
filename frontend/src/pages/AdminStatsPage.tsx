import React, { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { statsApi, type DashboardData } from '../lib/stats-api';
import { LoadingPage } from '../components/LoadingSpinner';
import { StatsCards } from '../components/admin/StatsCards';
import { ActivityChart } from '../components/admin/ActivityChart';
import { TopGiveaways } from '../components/admin/TopGiveaways';
import { ExportStats } from '../components/admin/ExportStats';
import { Button } from '../components/Button';

export const AdminStatsPage: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await statsApi.getDashboard();
      setDashboardData(data);
    } catch (error: any) {
      console.error('Failed to load dashboard:', error);
      setError(error.message || 'Ошибка загрузки статистики');
      
      // Если ошибка 401 или 403, показываем ограниченные данные
      if (error.response?.status === 401 || error.response?.status === 403) {
        console.log('Stats page: Auth error, showing limited view');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoBack = () => {
    navigate('/admin');
  };

  const handleGoHome = () => {
    navigate('/');
  };

  if (loading) {
    return <LoadingPage message="Загрузка статистики..." />;
  }

  if (error && !dashboardData) {
    return (
      <div className="min-h-screen bg-[#000000] p-6 flex items-center justify-center">
        <div className="text-center">
          <p className="text-ios-red mb-4">{error}</p>
          <div className="flex gap-4 justify-center">
            <Button onClick={handleGoHome}>На главную</Button>
            <Button variant="glass" onClick={loadDashboard}>Попробовать снова</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#000000] p-6">
      <div className="max-w-7xl mx-auto">
        {/* Кнопка назад */}
        <button
          onClick={handleGoBack}
          className="flex items-center gap-2 text-white/60 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft size={20} />
          Назад
        </button>

        {/* Заголовок */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white mb-1">
              📊 Статистика
            </h1>
            <p className="text-white/60 text-sm">
              Аналитика пользователей и участий
            </p>
          </div>

          <ExportStats />
        </div>

        {/* Карточки статистики */}
        {dashboardData && <StatsCards data={dashboardData.overview} />}

        {/* Топ розыгрышей */}
        {dashboardData && (
          <div className="mt-6">
            <TopGiveaways giveaways={dashboardData.topGiveaways} />
          </div>
        )}

        {/* График активности */}
        <div className="mt-6">
          <ActivityChart />
        </div>
      </div>
    </div>
  );
};
