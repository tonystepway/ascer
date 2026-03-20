import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Upload, Star } from 'lucide-react';
import { Button } from '../components/Button';
import { Input, TextArea } from '../components/Input';
import { LoadingPage } from '../components/LoadingSpinner';
import { adminGiveawaysApi, uploadApi } from '../lib/api';
import { useGiveawaysStore } from '../store/giveawaysStore';
import type { GiveawayCreateInput, GiveawayCategory } from '../types';

const categories = [
  'ВКонтакте',
  'Telegram',
  'YouTube',
  'TikTok',
  'Twitch',
  'Другое',
];

const giveawayCategories: { value: GiveawayCategory; label: string; description: string }[] = [
  { value: 'Standard', label: 'Стандартный', description: 'Обычный розыгрыш' },
  { value: 'VIP', label: 'VIP', description: 'Приоритетный розыгрыш (жёлтая подсветка)' },
  { value: 'Premium', label: 'Premium', description: 'Эксклюзивный розыгрыш (только 1)' },
  { value: 'Archive', label: 'Архив', description: 'Завершённый розыгрыш' },
];

// Компонент для защиты от индексации
const NoIndexMeta = () => (
  <>
    <meta name="robots" content="noindex, nofollow" />
    <meta name="googlebot" content="noindex, nofollow" />
    <meta name="yandex" content="noindex, nofollow" />
  </>
);

export const AdminGiveawayFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditMode = !!id;
  const { invalidateCache } = useGiveawaysStore();

  const [loading, setLoading] = useState(isEditMode);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<GiveawayCreateInput>({
    title: '',
    description: '',
    imageUrl: '',
    link: '',
    endDate: '',
    category: 'ВКонтакте',
    organizer: '',
    giveawayCategory: 'Standard',
  });

  useEffect(() => {
    if (isEditMode && id) {
      const fetchGiveaway = async () => {
        try {
          setLoading(true);
          const data = await adminGiveawaysApi.getAll();
          const giveaway = data.find((g) => g.id === id);

          if (!giveaway) {
            setError('Розыгрыш не найден');
            return;
          }

          setFormData({
            title: giveaway.title,
            description: giveaway.description,
            imageUrl: giveaway.imageUrl,
            link: giveaway.link,
            endDate: new Date(giveaway.endDate).toISOString().split('T')[0],
            category: giveaway.category,
            organizer: giveaway.organizer,
            giveawayCategory: giveaway.giveawayCategory || 'Standard',
          });
        } catch (err: any) {
          setError('Ошибка загрузки розыгрыша');
        } finally {
          setLoading(false);
        }
      };

      fetchGiveaway();
    }
  }, [id, isEditMode]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Пожалуйста, выберите изображение');
      return;
    }

    try {
      setUploadingImage(true);
      const url = await uploadApi.uploadImage(file);
      setFormData({ ...formData, imageUrl: url });
    } catch (err: any) {
      // Для демонстрации используем URL файла локально
      const localUrl = URL.createObjectURL(file);
      setFormData({ ...formData, imageUrl: localUrl });
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.imageUrl) {
      setError('Пожалуйста, загрузите изображение');
      return;
    }

    try {
      setSaving(true);
      setError(null);

      // Конвертируем дату в ISO формат
      const formDataWithISODate = {
        ...formData,
        endDate: new Date(formData.endDate).toISOString(),
      };

      if (isEditMode && id) {
        await adminGiveawaysApi.update(id, formDataWithISODate);
        // Инвалидация кэша после обновления
        invalidateCache();
      } else {
        await adminGiveawaysApi.create(formDataWithISODate);
        // Инвалидация кэша после создания
        invalidateCache();
      }

      navigate('/admin');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Ошибка сохранения');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingPage message="Загрузка розыгрыша..." />;
  }

  return (
    <div className="min-h-screen bg-ios-bg">
      {/* Защита от индексации */}
      <NoIndexMeta />

      {/* Header */}
      <header className="glass-light border-b border-white/10 sticky top-0 z-40">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <Button
            variant="glass"
            size="sm"
            icon={ArrowLeft}
            onClick={() => navigate('/admin')}
          >
            Назад
          </Button>
        </div>
      </header>

      {/* Form */}
      <main className="max-w-3xl mx-auto px-4 py-8">
        <div className="glass rounded-ios-lg p-6">
          <h1 className="text-2xl font-bold text-white mb-6">
            {isEditMode ? 'Редактировать розыгрыш' : 'Новый розыгрыш'}
          </h1>

          {error && (
            <div className="mb-6 p-4 bg-ios-red/20 border border-ios-red/50 rounded-ios-lg">
              <p className="text-ios-red">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Image Upload */}
            <div>
              <label className="block text-sm font-medium text-ios-muted mb-2">
                Изображение
              </label>
              <div className="flex items-center gap-4">
                {formData.imageUrl && (
                  <img
                    src={formData.imageUrl}
                    alt="Preview"
                    className="w-32 h-32 rounded-ios object-cover"
                  />
                )}
                <label className="glass-light px-4 py-2 rounded-ios cursor-pointer hover:bg-white/10 transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    disabled={uploadingImage}
                  />
                  <div className="flex items-center gap-2">
                    <Upload className="w-5 h-5" />
                    <span>{uploadingImage ? 'Загрузка...' : 'Загрузить изображение'}</span>
                  </div>
                </label>
              </div>
            </div>

            {/* Title */}
            <Input
              label="Название"
              placeholder="Например: iPhone 15 Pro Max"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />

            {/* Organizer */}
            <Input
              label="Организатор"
              placeholder="Например: @telegram_channel"
              value={formData.organizer}
              onChange={(e) => setFormData({ ...formData, organizer: e.target.value })}
              required
            />

            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-ios-muted mb-2">
                Категория
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="glass-light w-full px-4 py-2.5 rounded-ios text-white focus:outline-none focus:ring-2 focus:ring-ios-blue/50"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat} className="bg-ios-secondary">
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Giveaway Category (Status) */}
            <div>
              <label className="block text-sm font-medium text-ios-muted mb-2">
                Статус розыгрыша
              </label>
              <div className="grid grid-cols-1 gap-2">
                {giveawayCategories.map((cat) => (
                  <label
                    key={cat.value}
                    className={`glass-light px-4 py-3 rounded-ios cursor-pointer hover:bg-white/10 transition-colors flex items-center gap-3 ${
                      formData.giveawayCategory === cat.value
                        ? cat.value === 'Premium'
                          ? 'ring-2 ring-ios-premium'
                          : 'ring-2 ring-ios-blue'
                        : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name="giveawayCategory"
                      value={cat.value}
                      checked={formData.giveawayCategory === cat.value}
                      onChange={(e) =>
                        setFormData({ ...formData, giveawayCategory: e.target.value as GiveawayCategory })
                      }
                      className="w-4 h-4"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        {cat.value === 'Premium' && <Star className="w-4 h-4 fill-ios-premium text-ios-premium" />}
                        <span className="font-medium text-white">{cat.label}</span>
                      </div>
                      <p className="text-xs text-ios-muted">{cat.description}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Link */}
            <Input
              label="Ссылка для участия"
              type="url"
              placeholder="https://..."
              value={formData.link}
              onChange={(e) => setFormData({ ...formData, link: e.target.value })}
              required
            />

            {/* End Date */}
            <Input
              label="Дата окончания"
              type="date"
              value={formData.endDate}
              onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
              required
            />

            {/* Description */}
            <TextArea
              label="Описание"
              placeholder="Опишите условия участия..."
              rows={5}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
            />

            {/* Submit */}
            <div className="flex gap-4">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                disabled={saving || uploadingImage}
              >
                {saving ? 'Сохранение...' : isEditMode ? 'Сохранить' : 'Создать'}
              </Button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};
