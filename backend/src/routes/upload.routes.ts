import { Router } from 'express';
import multer from 'multer';
import { authMiddleware } from '../middleware/auth.middleware';
import { uploadImage } from '../controllers/upload.controller';
import path from 'path';
import fs from 'fs';

const router = Router();

// Настройка multer для загрузки файлов
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    const uploadsDir = path.join(__dirname, '../../uploads');

    // Создаём директорию если не существует
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    console.log('Upload destination:', uploadsDir);
    cb(null, uploadsDir);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const filename = `${uniqueSuffix}${path.extname(file.originalname)}`;
    console.log('Upload filename:', filename, 'Original:', file.originalname, 'Mimetype:', file.mimetype);
    cb(null, filename);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB лимит
  },
  fileFilter: (_req, file, cb) => {
    console.log('File filter:', file.originalname, file.mimetype);
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error('Только изображения (jpeg, jpg, png, gif, webp)'));
    }
  },
});

// POST /api/admin/upload - Загрузка изображения
router.post('/upload', authMiddleware, (req, _res, next) => {
  console.log('Upload request received');
  console.log('Content-Type:', req.headers['content-type']);
  console.log('Headers:', req.headers);
  next();
}, upload.single('image'), (req, res, next) => {
  if (!req.file) {
    console.log('No file uploaded');
    res.status(400).json({ message: 'Файл не загружен. Проверьте имя поля (должно быть "image") и Content-Type (multipart/form-data)' });
    return;
  }
  console.log('File uploaded successfully:', req.file.filename);
  next();
}, uploadImage);

export default router;
