import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Edit, Trash2, LogOut, ExternalLink, Eye, BarChart3 } from 'lucide-react';
import { Button } from '../components/Button';
import { useAuthStore } from '../store/authStore';
import { useGiveawaysStore } from '../store/giveawaysStore';
import { adminGiveawaysApi } from '../lib/api';
import { LoadingPage } from '../components/LoadingSpinner';
import type { Giveaway } from '../types';
import { format } from 'date-fns';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

// Компонент для защиты от индексации
const NoIndexMeta = () => (
  <>
    <meta name="robots" content="noindex, nofollow" />
    <meta name="googlebot" content="noindex, nofollow" />
    <meta name="yandex" content="noindex, nofollow" />
  </>
);

export const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { logout, admin } = useAuthStore();
  const { invalidateCache } = useGiveawaysStore();
  const [giveaways, setGiveaways] = useState<Giveaway[]>([]);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = (message: string, type: 'success' | 'error' | 'info') => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const fetchGiveaways = async () => {
    try {
      setLoading(true);
      const data = await adminGiveawaysApi.getAll();
      setGiveaways(data);
    } catch (err: any) {
      addToast('Ошибка загрузки розыгрышей', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGiveaways();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Вы уверены, что хотите удалить этот розыгрыш?')) return;

    try {
      await adminGiveawaysApi.delete(id);
      addToast('Розыгрыш удалён', 'success');
      invalidateCache();
      fetchGiveaways();
    } catch (err: any) {
      addToast('Ошибка при удалении', 'error');
    }
  };

  const handleToggleActive = async (id: string, currentStatus: boolean) => {
    try {
      await adminGiveawaysApi.update(id, { isActive: !currentStatus });
      addToast('Статус изменён', 'success');
      invalidateCache();
      fetchGiveaways();
    } catch (err: any) {
      addToast('Ошибка при изменении статуса', 'error');
    }
  };

  if (loading) {
    return <LoadingPage message="Загрузка розыгрышей..." />;
  }

  return (
    <div className="min-h-screen bg-ios-bg">
      {/* Защита от индексации */}
      <NoIndexMeta />

      {/* Header */}
      <header className="glass-light border-b border-white/10 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-white">Админ-панель</h1>
              <p className="text-sm text-ios-muted">Добро пожаловать, {admin?.login}</p>
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                variant="glass"
                size="sm"
                onClick={() => navigate('/admin/stats')}
                title="Статистика"
              >
                <BarChart3 className="w-4 h-4" />
              </Button>
              <Button
                variant="glass"
                size="sm"
                onClick={() => navigate('/')}
              >
                <ExternalLink className="w-4 h-4" />
              </Button>
              <Button
                variant="danger"
                size="sm"
                icon={LogOut}
                onClick={logout}
              >
                Выйти
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Actions */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">Розыгрыши</h2>
          <Button
            variant="primary"
            icon={Plus}
            onClick={() => navigate('/admin/create')}
          >
            Создать розыгрыш
          </Button>
        </div>

        {/* Table */}
        <div className="glass rounded-ios-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-white/5 border-b border-white/10">
                <tr>
                  <th className="text-left py-3 px-4 text-sm font-medium text-ios-muted">
                    Изображение
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-ios-muted">
                    Название
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-ios-muted">
                    Категория
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-ios-muted">
                    Окончание
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-ios-muted">
                    Статус
                  </th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-ios-muted">
                    Действия
                  </th>
                </tr>
              </thead>
              <tbody>
                {giveaways.map((giveaway) => (
                  <tr
                    key={giveaway.id}
                    className="border-b border-white/5 last:border-b-0 hover:bg-white/5"
                  >
                    <td className="py-3 px-4">
                      <img
                        src={giveaway.imageUrl}
                        alt={giveaway.title}
                        className="w-12 h-12 rounded-ios object-cover"
                      />
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-white font-medium">{giveaway.title}</p>
                      <p className="text-xs text-ios-muted">{giveaway.organizer}</p>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-1 bg-ios-blue/20 text-ios-blue rounded-full text-xs">
                        {giveaway.category}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-ios-muted text-sm">
                      {format(new Date(giveaway.endDate), 'dd.MM.yyyy')}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => handleToggleActive(giveaway.id, giveaway.isActive)}
                        className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                          giveaway.isActive
                            ? 'bg-ios-green/20 text-ios-green'
                            : 'bg-ios-muted/20 text-ios-muted'
                        }`}
                      >
                        {giveaway.isActive ? 'Активен' : 'Неактивен'}
                      </button>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="glass"
                          size="sm"
                          icon={Eye}
                          onClick={() => navigate(`/giveaway/${giveaway.id}`)}
                        />
                        <Button
                          variant="glass"
                          size="sm"
                          icon={Edit}
                          onClick={() => navigate(`/admin/edit/${giveaway.id}`)}
                        />
                        <Button
                          variant="danger"
                          size="sm"
                          icon={Trash2}
                          onClick={() => handleDelete(giveaway.id)}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {giveaways.length === 0 && (
            <div className="text-center py-12">
              <p className="text-ios-muted">Розыгрышей пока нет</p>
              <Button
                variant="primary"
                className="mt-4"
                icon={Plus}
                onClick={() => navigate('/admin/create')}
              >
                Создать первый розыгрыш
              </Button>
            </div>
          )}
        </div>
      </main>

      {/* Toast */}
      <div className="fixed bottom-4 right-4 z-50">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`glass mb-2 px-4 py-3 rounded-ios-lg flex items-center gap-2 min-w-[280px] ${
              toast.type === 'success'
                ? 'bg-ios-green/20 border border-ios-green/50'
                : toast.type === 'error'
                ? 'bg-ios-red/20 border border-ios-red/50'
                : 'bg-ios-blue/20 border border-ios-blue/50'
            }`}
          >
            <span className={`text-sm ${
              toast.type === 'success' ? 'text-ios-green' :
              toast.type === 'error' ? 'text-ios-red' : 'text-ios-blue'
            }`}>
              {toast.message}
            </span>
            <button onClick={() => removeToast(toast.id)} className="ml-auto">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
