import { z } from 'zod';

// Валидация URL изображения (поддерживаем http(s) и локальные пути /uploads/...)
const imageUrlSchema = z.string().refine(
  (val) => {
    // Проверяем полный URL
    if (val.startsWith('http://') || val.startsWith('https://')) {
      try {
        new URL(val);
        return true;
      } catch {
        return false;
      }
    }
    // Проверяем локальный путь
    if (val.startsWith('/uploads/')) {
      return true;
    }
    return false;
  },
  'Неверный формат URL изображения'
);

// Валидация категории розыгрыша
const giveawayCategorySchema = z.enum(['Premium', 'VIP', 'Standard', 'Archive']).default('Standard');

export const createGiveawaySchema = z.object({
  title: z.string().min(1, 'Название обязательно').max(200, 'Название слишком длинное'),
  description: z.string().min(1, 'Описание обязательно').max(5000, 'Описание слишком длинное'),
  imageUrl: imageUrlSchema,
  link: z.string().url('Неверный формат URL ссылки'),
  endDate: z.string().refine(
    (date) => !isNaN(Date.parse(date)),
    'Неверный формат даты'
  ),
  category: z.string().min(1, 'Категория обязательна'),
  organizer: z.string().min(1, 'Организатор обязателен').max(100, 'Организатор слишком длинный'),
  giveawayCategory: giveawayCategorySchema,
});

export const updateGiveawaySchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().min(1).max(5000).optional(),
  imageUrl: imageUrlSchema.optional(),
  link: z.string().url().optional(),
  endDate: z.string().optional(),
  category: z.string().min(1).optional(),
  organizer: z.string().min(1).max(100).optional(),
  isActive: z.boolean().optional(),
  giveawayCategory: giveawayCategorySchema.optional(),
});

export const loginSchema = z.object({
  login: z.string().min(1, 'Логин обязателен'),
  password: z.string().min(1, 'Пароль обязателен'),
});
