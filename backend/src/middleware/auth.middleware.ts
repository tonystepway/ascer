import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
  adminId?: string;
  userId?: string;
  publicId?: string;
}

/**
 * Middleware для проверки JWT токена админа
 */
export const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction): void => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ message: 'Требуется авторизация' });
      return;
    }

    const token = authHeader.split(' ')[1];
    const secret = process.env.JWT_SECRET || 'secret';

    const decoded = jwt.verify(token, secret) as { adminId: string };
    req.adminId = decoded.adminId;

    next();
  } catch (error) {
    res.status(401).json({ message: 'Неверный токен авторизации' });
  }
};

/**
 * Middleware для проверки JWT токена пользователя
 */
export const userAuthMiddleware = (req: AuthRequest, res: Response, next: NextFunction): void => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ message: 'Требуется авторизация' });
      return;
    }

    const token = authHeader.split(' ')[1];
    const secret = process.env.JWT_SECRET || 'secret';

    const decoded = jwt.verify(token, secret) as { userId: string; publicId: string };
    req.userId = decoded.userId;
    req.publicId = decoded.publicId;

    next();
  } catch (error) {
    res.status(401).json({ message: 'Неверный токен авторизации' });
  }
};
