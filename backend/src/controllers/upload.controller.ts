import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';

// Загрузка изображения
export const uploadImage = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ message: 'Файл не загружен' });
      return;
    }

    // В продакшене здесь будет загрузка на сервер или в облачное хранилище
    // Для разработки возвращаем локальный путь
    const imageUrl = `/uploads/${req.file.filename}`;

    res.json({ url: imageUrl });
  } catch (error) {
    console.error('Upload image error:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};
