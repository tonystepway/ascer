import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../index';
import { loginSchema } from '../validators/giveaway.validator';

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    // Валидация входных данных
    const validatedData = loginSchema.parse(req.body);

    // Поиск админа по логину
    const admin = await prisma.admin.findUnique({
      where: { login: validatedData.login },
    });

    if (!admin) {
      res.status(401).json({ message: 'Неверный логин или пароль' });
      return;
    }

    // Проверка пароля
    const isValidPassword = await bcrypt.compare(validatedData.password, admin.password);

    if (!isValidPassword) {
      res.status(401).json({ message: 'Неверный логин или пароль' });
      return;
    }

    // Генерация JWT токена
    const secret = process.env.JWT_SECRET || 'secret';
    const expiresIn = process.env.JWT_EXPIRES_IN || '24h';
    
    const token = jwt.sign(
      { adminId: admin.id },
      secret,
      { expiresIn } as jwt.SignOptions
    );

    res.json({
      token,
      admin: {
        id: admin.id,
        login: admin.login,
        createdAt: admin.createdAt.toISOString(),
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

export const getMe = async (req: Request, res: Response): Promise<void> => {
  try {
    const adminId = (req as any).adminId;

    const admin = await prisma.admin.findUnique({
      where: { id: adminId },
      select: {
        id: true,
        login: true,
        createdAt: true,
      },
    });

    if (!admin) {
      res.status(404).json({ message: 'Админ не найден' });
      return;
    }

    res.json(admin);
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};
