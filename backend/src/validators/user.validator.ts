import { z } from 'zod';

// Схема для регистрации (входные данные не требуются)
export const registerSchema = z.object({});

// Схема для входа по ID
export const loginSchema = z.object({
  publicId: z.string()
    .length(17, 'Public ID должен содержать 17 символов')
    .regex(/^GW-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/, 'Неверный формат Public ID'),
});

// Схема для обновления настроек пользователя
export const userSettingsSchema = z.object({
  deviceLimit: z.number().min(0).max(10).optional(),
});
