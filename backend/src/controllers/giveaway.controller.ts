import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../index';
import { AuthRequest } from '../middleware/auth.middleware';
import { createGiveawaySchema, updateGiveawaySchema } from '../validators/giveaway.validator';
import { cache } from '../utils/cache';

// Ключи для кэширования
const CACHE_KEYS = {
  ALL_GIVEAWAYS: 'giveaways:all',
  ACTIVE_GIVEAWAYS: 'giveaways:active',
};

const CACHE_TTL = {
  ALL_GIVEAWAYS: 2 * 60 * 1000, // 2 минуты
  ACTIVE_GIVEAWAYS: 1 * 60 * 1000, // 1 минута
};

// Получить все розыгрыши (публичный доступ)
export const getAll = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { category, search, sort = 'date' } = req.query;
    
    // Создаём уникальный ключ кэша на основе параметров
    const cacheKey = `${CACHE_KEYS.ALL_GIVEAWAYS}:${category || 'all'}:${search || 'all'}:${sort}`;
    
    // Проверяем кэш
    const cached = cache.get(cacheKey);
    if (cached) {
      console.log('✅ Кэш розыгрышей (hit)');
      res.json(cached);
      return;
    }
    
    console.log('⏳ Загрузка розыгрышей из БД (miss)');

    const where: any = { isActive: true };

    // Фильтр по категории
    if (category && category !== 'Все') {
      where.category = category;
    }

    // Поиск по названию
    if (search) {
      where.title = { contains: search as string, mode: 'insensitive' };
    }

    // Сортировка
    const orderBy: any = {};
    if (sort === 'popular') {
      orderBy.createdAt = 'desc';
    } else {
      orderBy.endDate = 'asc';
    }

    const giveaways = await prisma.giveaway.findMany({
      where,
      orderBy,
    });

    // Сохраняем в кэш
    cache.set(cacheKey, giveaways, CACHE_TTL.ALL_GIVEAWAYS);

    res.json(giveaways);
  } catch (error) {
    console.error('Get all giveaways error:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// Получить один розыгрыш (публичный доступ)
export const getById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const giveaway = await prisma.giveaway.findUnique({
      where: { id },
    });

    if (!giveaway) {
      res.status(404).json({ message: 'Розыгрыш не найден' });
      return;
    }

    res.json(giveaway);
  } catch (error) {
    console.error('Get giveaway by id error:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// Получить активные розыгрыши (публичный доступ)
export const getActive = async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const giveaways = await prisma.giveaway.findMany({
      where: {
        isActive: true,
        endDate: { gt: new Date() },
      },
      orderBy: { endDate: 'asc' },
    });

    res.json(giveaways);
  } catch (error) {
    console.error('Get active giveaways error:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// Получить все розыгрыши (админ)
export const getAllAdmin = async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const giveaways = await prisma.giveaway.findMany({
      orderBy: { createdAt: 'desc' },
    });

    res.json(giveaways);
  } catch (error) {
    console.error('Get all admin giveaways error:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// Создать розыгрыш (админ)
export const create = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const validatedData = createGiveawaySchema.parse(req.body);

    // Логика Premium/VIP: если создаётся Premium, старый Premium становится VIP
    let giveawayCategoryToUse = validatedData.giveawayCategory || 'Standard';

    if (giveawayCategoryToUse === 'Premium') {
      // Найти текущий Premium розыгрыш
      const existingPremium = await prisma.giveaway.findFirst({
        where: { giveawayCategory: 'Premium' },
      });

      // Если есть Premium, меняем его на VIP
      if (existingPremium) {
        await prisma.giveaway.update({
          where: { id: existingPremium.id },
          data: { giveawayCategory: 'VIP' },
        });
      }
    }

    const giveaway = await prisma.giveaway.create({
      data: {
        ...validatedData,
        giveawayCategory: giveawayCategoryToUse,
      },
    });

    // Инвалидация кэша
    cache.clear();
    console.log('🗑️ Кэш очищен после создания розыгрыша');

    res.status(201).json(giveaway);
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ message: error.errors[0].message });
      return;
    }
    console.error('Create giveaway error:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// Обновить розыгрыш (админ)
export const update = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const validatedData = updateGiveawaySchema.parse(req.body);
    const newCategory = validatedData.giveawayCategory;

    console.log('=== UPDATE GIVEAWAY ===');
    console.log('ID:', id);
    console.log('Received data:', req.body);
    console.log('Validated data:', validatedData);
    console.log('New category:', newCategory);

    // ============================================
    // Логика категорий с лимитами
    // ============================================
    // Premium: только 1 (старый Premium → VIP)
    // VIP: от 1 до 5 (если больше 5, старые VIP → Standard)
    // Standard: от 0 до 2000 (если больше 2000, старые Standard → Archive)
    // Archive: не ограничено
    // ============================================

    // Если устанавливается Premium, старый Premium становится VIP
    if (newCategory === 'Premium') {
      console.log('Setting Premium, looking for existing Premium...');
      const existingPremium = await prisma.giveaway.findFirst({
        where: {
          giveawayCategory: 'Premium',
          id: { not: id },
        },
      });
      console.log('Existing Premium:', existingPremium?.id);

      if (existingPremium) {
        console.log('Changing existing Premium to VIP');
        await prisma.giveaway.update({
          where: { id: existingPremium.id },
          data: { giveawayCategory: 'VIP' },
        });
      }
    }

    // Если устанавливается VIP, проверяем лимит (максимум 5)
    if (newCategory === 'VIP') {
      console.log('Setting VIP, checking limit...');
      // Считаем текущие VIP (исключая текущий розыгрыш)
      const vipCount = await prisma.giveaway.count({
        where: {
          giveawayCategory: 'VIP',
          id: { not: id },
        },
      });
      console.log('Current VIP count:', vipCount);

      // Если уже 5 VIP, самый старый становится Standard
      if (vipCount >= 5) {
        const oldestVIP = await prisma.giveaway.findFirst({
          where: {
            giveawayCategory: 'VIP',
            id: { not: id },
          },
          orderBy: { createdAt: 'asc' },
        });

        if (oldestVIP) {
          console.log('VIP limit reached, changing oldest VIP to Standard:', oldestVIP.id);
          await prisma.giveaway.update({
            where: { id: oldestVIP.id },
            data: { giveawayCategory: 'Standard' },
          });
        }
      }
    }

    // Если устанавливается Standard, проверяем лимит (максимум 2000)
    if (newCategory === 'Standard') {
      console.log('Setting Standard, checking limit...');
      // Считаем текущие Standard (исключая текущий розыгрыш)
      const standardCount = await prisma.giveaway.count({
        where: {
          giveawayCategory: 'Standard',
          id: { not: id },
        },
      });
      console.log('Current Standard count:', standardCount);

      // Если уже 2000 Standard, самый старый становится Archive
      if (standardCount >= 2000) {
        const oldestStandard = await prisma.giveaway.findFirst({
          where: {
            giveawayCategory: 'Standard',
            id: { not: id },
          },
          orderBy: { createdAt: 'asc' },
        });

        if (oldestStandard) {
          console.log('Standard limit reached, changing oldest Standard to Archive:', oldestStandard.id);
          await prisma.giveaway.update({
            where: { id: oldestStandard.id },
            data: { giveawayCategory: 'Archive' },
          });
        }
      }
    }

    // Если устанавливается Archive, ничего не делаем (может быть много архивных)

    console.log('Updating giveaway with data:', {
      ...validatedData,
      endDate: validatedData.endDate ? new Date(validatedData.endDate) : undefined,
    });

    const giveaway = await prisma.giveaway.update({
      where: { id },
      data: {
        ...validatedData,
        endDate: validatedData.endDate ? new Date(validatedData.endDate) : undefined,
      },
    });

    console.log('Giveaway updated successfully:', giveaway.id);
    console.log('New category:', giveaway.giveawayCategory);
    console.log('========================');

    // Инвалидация кэша
    cache.clear();
    console.log('🗑️ Кэш очищен после обновления розыгрыша');

    res.json(giveaway);
  } catch (error: any) {
    console.error('Update giveaway error:', error);
    if (error instanceof z.ZodError) {
      console.error('Validation errors:', error.errors);
      res.status(400).json({ message: error.errors[0].message });
      return;
    }
    if (error.code === 'P2025') {
      res.status(404).json({ message: 'Розыгрыш не найден' });
      return;
    }
    console.error('Update giveaway error:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// Удалить розыгрыш (админ)
export const remove = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    await prisma.giveaway.delete({
      where: { id },
    });

    // Инвалидация кэша
    cache.clear();
    console.log('🗑️ Кэш очищен после удаления розыгрыша');

    res.json({ message: 'Розыгрыш удалён' });
  } catch (error: any) {
    if (error.code === 'P2025') {
      res.status(404).json({ message: 'Розыгрыш не найден' });
      return;
    }
    console.error('Delete giveaway error:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};
