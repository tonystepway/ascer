import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../index';
import { generatePublicId, generateSecretKey } from '../utils/id-generator';
import { generateAuthQR } from '../utils/qr-generator';
import { loginSchema, userSettingsSchema } from '../validators/user.validator';
import { AuthRequest } from '../middleware/auth.middleware';
import { incrementDailyRegistrations } from '../services/stats-aggregator.service';

/**
 * Регистрация нового пользователя
 * POST /api/user/register
 * 
 * Генерирует Public ID и Secret Key, создаёт пользователя в БД,
 * возвращает JWT токен, данные пользователя, Secret Key и QR-код.
 * Secret Key показывается только один раз!
 */
export const register = async (_req: Request, res: Response): Promise<void> => {
  try {
    // Генерация уникальных ID и Secret Key
    let publicId = generatePublicId();
    let secretKey = generateSecretKey();
    
    // Проверка уникальности Public ID
    let existing = await prisma.user.findUnique({ where: { publicId } });
    while (existing) {
      publicId = generatePublicId();
      secretKey = generateSecretKey();
      existing = await prisma.user.findUnique({ where: { publicId } });
    }
    
    // Хеширование Secret Key
    const secretKeyHash = await bcrypt.hash(secretKey, 10);
    
    // Создание пользователя в БД
    const user = await prisma.user.create({
      data: {
        publicId,
        secretKeyHash,
      },
    });
    
    // Генерация JWT токена
    const token = jwt.sign(
      { userId: user.id, publicId: user.publicId },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' } as jwt.SignOptions
    );
    
    // Генерация QR-кода
    const qrCode = await generateAuthQR(publicId, secretKey);

    // Трекинг регистрации для статистики
    await incrementDailyRegistrations();

    res.status(201).json({
      token,
      user: {
        id: user.id,
        publicId: user.publicId,
        deviceLimit: user.deviceLimit,
        createdAt: user.createdAt.toISOString(),
      },
      secretKey,  // Показывается только один раз!
      qrCode,     // Base64 PNG data URL
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

/**
 * Вход по Public ID
 * POST /api/user/login
 * 
 * Проверяет существование пользователя по Public ID,
 * обновляет время последнего входа, возвращает JWT токен.
 */
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { publicId } = loginSchema.parse(req.body);
    
    // Поиск пользователя
    const user = await prisma.user.findUnique({
      where: { publicId },
    });
    
    if (!user) {
      res.status(401).json({ message: 'Неверный Public ID' });
      return;
    }
    
    // Обновление времени последнего входа
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });
    
    // Генерация JWT токена
    const token = jwt.sign(
      { userId: user.id, publicId: user.publicId },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' } as jwt.SignOptions
    );
    
    res.json({
      token,
      user: {
        id: user.id,
        publicId: user.publicId,
        deviceLimit: user.deviceLimit,
        createdAt: user.createdAt.toISOString(),
      },
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ message: error.errors[0].message });
      return;
    }
    console.error('Login error:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

/**
 * Получение данных текущего пользователя
 * GET /api/user/me
 * 
 * Возвращает данные авторизованного пользователя.
 * Требуется JWT токен.
 */
export const getMe = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = (req as any).userId;
    
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        publicId: true,
        deviceLimit: true,
        lastLoginAt: true,
        createdAt: true,
      },
    });
    
    if (!user) {
      res.status(404).json({ message: 'Пользователь не найден' });
      return;
    }
    
    res.json(user);
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

/**
 * Обновление настроек пользователя
 * PATCH /api/user/settings
 * 
 * Позволяет обновить настройки (например, deviceLimit).
 * Требуется JWT токен.
 */
export const updateSettings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = (req as any).userId;
    const { deviceLimit } = userSettingsSchema.parse(req.body);
    
    const user = await prisma.user.update({
      where: { id: userId },
      data: { deviceLimit: deviceLimit ?? 0 },
      select: {
        id: true,
        publicId: true,
        deviceLimit: true,
      },
    });
    
    res.json(user);
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ message: error.errors[0].message });
      return;
    }
    console.error('Update settings error:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

/**
 * Удаление аккаунта
 * DELETE /api/user/account
 * 
 * Безвозвратно удаляет аккаунт пользователя.
 * Требуется JWT токен.
 */
export const deleteAccount = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = (req as any).userId;
    
    await prisma.user.delete({
      where: { id: userId },
    });
    
    res.json({ message: 'Аккаунт удалён' });
  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};
