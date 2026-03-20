import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import compression from 'compression';
import { PrismaClient } from '@prisma/client';
import authRoutes from './routes/auth.routes';
import giveawayRoutes from './routes/giveaway.routes';
import adminRoutes from './routes/admin.routes';
import uploadRoutes from './routes/upload.routes';
import userRoutes from './routes/user.routes';
import suggestionRoutes from './routes/suggestion.routes';
import statsRoutes from './routes/stats.routes';
import { initStatsJobs } from './scripts/daily-stats-job';
import { cache } from './utils/cache';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Prisma клиент с оптимизированным connection pooling
export const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'production' ? ['error', 'warn'] : ['query', 'error', 'warn'],
});

// Middleware
// Compression (gzip) - должно быть первым после cors
app.use(compression());

// CORS для production (Vercel + Timeweb)
const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'];

app.use(cors({
  origin: function (origin, callback) {
    // Разрешаем запросы без origin (mobile apps, curl)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) !== -1 || origin.includes('vercel.app')) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json({ limit: '10mb' })); // Увеличиваем лимит для загружаемых файлов
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Статические файлы для загруженных изображений (с кэшированием)
app.use('/uploads', express.static(path.join(__dirname, '../uploads'), {
  maxAge: '1d', // Кэшируем статику на 1 день
}));

// Логгер запросов (оптимизированный - не логируем health checks)
app.use((req, res, next) => {
  // Не логируем частые запросы к health check
  if (req.path === '/api/health') {
    return next();
  }
  
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    if (duration > 1000) { // Логируем только медленные запросы (>1 сек)
      console.log(`⚠️ SLOW: ${req.method} ${req.path} - ${duration}ms`);
    }
  });
  next();
});

// Роуты
app.use('/api/admin', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', giveawayRoutes);
app.use('/api/admin', uploadRoutes);
app.use('/api/user', userRoutes);  // Маршруты пользователя
app.use('/api/suggestions', suggestionRoutes);  // Предложения розыгрышей
app.use('/api/stats', statsRoutes);  // Статистика

// Health check (с проверкой БД и кэша)
app.get('/api/health', async (_req, res) => {
  const start = Date.now();
  
  try {
    // Проверка подключения к БД
    await prisma.$queryRaw`SELECT 1`;
  } catch (error) {
    console.error('Health check DB error:', error);
    return res.status(503).json({
      status: 'error',
      message: 'Database connection failed',
      timestamp: new Date().toISOString(),
    });
  }
  
  // Статистика кэша
  const cacheStats = cache.getStats();
  
  return res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    cache: {
      size: cacheStats.size,
    },
    responseTime: Date.now() - start + 'ms',
  });
});

// Обработка ошибок
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    message: err.message || 'Внутренняя ошибка сервера',
  });
});

// Запуск сервера
async function startServer() {
  try {
    // Проверка подключения к БД
    await prisma.$connect();
    console.log('✓ Подключение к базе данных успешно');

    // Инициализация cron задач
    initStatsJobs();

    app.listen(PORT, () => {
      console.log(`✓ Сервер запущен на порту ${PORT}`);
      console.log(`✓ API доступно по адресу http://localhost:${PORT}/api`);
    });
  } catch (error) {
    console.error('✗ Ошибка запуска сервера:', error);
    process.exit(1);
  }
}

// Graceful shutdown
const gracefulShutdown = async (signal: string) => {
  console.log(`\n✓ Получен сигнал ${signal}, начинаем остановку...`);
  
  // Закрываем сервер
  await new Promise<void>((resolve) => {
    app.listen().close(() => {
      console.log('✓ HTTP сервер остановлен');
      resolve();
    });
  });
  
  // Отключаемся от БД
  await prisma.$disconnect();
  console.log('✓ Подключение к БД закрыто');
  
  // Очищаем кэш
  cache.clear();
  console.log('✓ Кэш очищен');
  
  console.log('✓ Остановка завершена');
  process.exit(0);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Обработка неообработанных ошибок
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  gracefulShutdown('uncaughtException');
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  gracefulShutdown('unhandledRejection');
});

startServer();
