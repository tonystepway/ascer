// Mock-данные для разработки без бэкенда
import type { Giveaway } from '../types';

// Фиксированные ID для стабильности (чтобы не менялись при HMR и перезагрузке)
// Эти ID никогда не меняются
const generateId = (index = 0) => `giveaway-${String(index + 1).padStart(3, '0')}`;

// Mock-данные розыгрышей - используем фиксированные индексы
const mockGiveawaysData: Giveaway[] = [
  {
    id: generateId(0),
    title: 'Автомобиль Tesla Model 3',
    description: 'Эксклюзивный розыгрыш! Выиграй новый электромобиль Tesla Model 3. Для участия подпишись на все наши соцсети, сделай репост и пригласи 5 друзей. Розыгрыш проводится при поддержке официальных партнёров.',
    imageUrl: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=600&h=400&fit=crop',
    link: 'https://vk.com/premium_giveaway',
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    category: 'ВКонтакте',
    organizer: 'PremiumGiveaways',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    giveawayCategory: 'Premium',
  },
  {
    id: generateId(1),
    title: 'MacBook Pro 16" M3 Max',
    description: 'Эксклюзивный розыгрыш! Новейший MacBook Pro с чипом M3 Max и 36GB памяти. Для участия подпишись и сделай репост.',
    imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&h=400&fit=crop',
    link: 'https://vk.com/vip_giveaway',
    endDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString(),
    category: 'ВКонтакте',
    organizer: 'VIPGiveaways',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    giveawayCategory: 'VIP',
  },
  {
    id: generateId(2),
    title: 'iPhone 15 Pro Max',
    description: 'Разыгрываем флагманский смартфон от Apple! Участвуй и выиграй новый iPhone 15 Pro Max с памятью 256GB. Для участия подпишись на наш канал и сделай репост.',
    imageUrl: 'https://images.unsplash.com/photo-1696446702022-0af1fbb4227b?w=600&h=400&fit=crop',
    link: 'https://vk.com/giveaway1',
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    category: 'ВКонтакте',
    organizer: 'TechGiveaways',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    giveawayCategory: 'Standard',
  },
  {
    id: generateId(3),
    title: 'PlayStation 5 Slim',
    description: 'Мечтаешь о PS5? Участвуй в розыгрыше и выиграй консоль нового поколения! В комплекте два контроллера и подписка PS Plus на 3 месяца.',
    imageUrl: 'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=600&h=400&fit=crop',
    link: 'https://t.me/giveaway2',
    endDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
    category: 'Telegram',
    organizer: 'GameZone',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    giveawayCategory: 'Standard',
  },
  {
    id: generateId(4),
    title: 'MacBook Air M3',
    description: 'Новый MacBook Air с чипом M3! Идеален для работы и творчества. Участвуй и выиграй этот потрясающий ноутбук.',
    imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&h=400&fit=crop',
    link: 'https://vk.com/giveaway3',
    endDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    category: 'ВКонтакте',
    organizer: 'AppleFans',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    giveawayCategory: 'Standard',
  },
  {
    id: generateId(5),
    title: 'AirPods Pro 2',
    description: 'Беспроводные наушники с шумоподавлением. Отличный звук и комфорт. Участвуй в розыгрыше!',
    imageUrl: 'https://images.unsplash.com/photo-1603351154351-5cf99bc7541c?w=600&h=400&fit=crop',
    link: 'https://youtube.com/giveaway4',
    endDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    category: 'YouTube',
    organizer: 'TechReview',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    giveawayCategory: 'Standard',
  },
  {
    id: generateId(6),
    title: 'Игровой монитор 144Hz',
    description: '27-дюймовый игровой монитор с частотой 144Hz и поддержкой G-Sync. Подари себе преимущество в играх!',
    imageUrl: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600&h=400&fit=crop',
    link: 'https://t.me/giveaway5',
    endDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
    category: 'Telegram',
    organizer: 'PCMasterRace',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    giveawayCategory: 'Standard',
  },
  {
    id: generateId(7),
    title: 'Умные часы Samsung Galaxy Watch 6',
    description: 'Стильные и функциональные умные часы. Мониторинг здоровья, уведомления и до 40 часов работы.',
    imageUrl: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=600&h=400&fit=crop',
    link: 'https://t.me/giveaway6',
    endDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString(),
    category: 'Telegram',
    organizer: 'GadgetLife',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    giveawayCategory: 'Standard',
  },
  {
    id: generateId(8),
    title: 'Механическая клавиатура',
    description: 'Премиальная механическая клавиатура с RGB подсветкой и переключателями Cherry MX.',
    imageUrl: 'https://images.unsplash.com/photo-1595225476474-87563907a212?w=600&h=400&fit=crop',
    link: 'https://twitch.tv/giveaway7',
    endDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    category: 'Twitch',
    organizer: 'StreamGear',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    giveawayCategory: 'Standard',
  },
  {
    id: generateId(9),
    title: 'Беспроводная зарядка MagSafe',
    description: 'Оригинальная беспроводная зарядка от Apple. Быстрая и удобная зарядка для iPhone.',
    imageUrl: 'https://images.unsplash.com/photo-1616348436168-de43ad0db279?w=600&h=400&fit=crop',
    link: 'https://vk.com/giveaway8',
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    category: 'ВКонтакте',
    organizer: 'iAccessories',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    giveawayCategory: 'Standard',
  },
  {
    id: generateId(10),
    title: 'Экшн-камера GoPro Hero 12',
    description: 'Снимай свои приключения в 5K! Водонепроницаемая, стабилизация, ночной режим.',
    imageUrl: 'https://images.unsplash.com/photo-1565849904461-04a58ad3fb73?w=600&h=400&fit=crop',
    link: 'https://youtube.com/giveaway9',
    endDate: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000).toISOString(),
    category: 'YouTube',
    organizer: 'AdventureTime',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    giveawayCategory: 'Standard',
  },
  {
    id: generateId(11),
    title: 'Портативная колонка JBL',
    description: 'Мощный звук в компактном корпусе. Водонепроницаемая, 24 часа работы.',
    imageUrl: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&h=400&fit=crop',
    link: 'https://tiktok.com/giveaway10',
    endDate: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString(),
    category: 'TikTok',
    organizer: 'MusicVibes',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    giveawayCategory: 'Standard',
  },
  {
    id: generateId(12),
    title: 'Фитнес-браслет Xiaomi Mi Band 8',
    description: 'Трекер активности с AMOLED дисплеем. Мониторинг пульса, сна, 150+ спортивных режимов.',
    imageUrl: 'https://images.unsplash.com/photo-1576243345690-4e4b79b63288?w=600&h=400&fit=crop',
    link: 'https://vk.com/giveaway11',
    endDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString(),
    category: 'ВКонтакте',
    organizer: 'FitLife',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    giveawayCategory: 'Standard',
  },
  {
    id: generateId(13),
    title: 'Ретро-консоль с 10000 игр',
    description: 'Портативная консоль с библиотекой классических игр. Поддержка эмуляторов.',
    imageUrl: 'https://images.unsplash.com/photo-1551103782-8ab07afd45c1?w=600&h=400&fit=crop',
    link: 'https://t.me/giveaway12',
    endDate: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000).toISOString(),
    category: 'Telegram',
    organizer: 'RetroGaming',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    giveawayCategory: 'Standard',
  },
];

// Хранилище в памяти
let giveaways = [...mockGiveawaysData];

// API для работы с моками
export const mockGiveawaysApi = {
  // Получить все розыгрыши
  getAll: async (category?: string, search?: string, sort?: string) => {
    await simulateDelay();
    let result = [...giveaways];

    // Фильтр по категории
    if (category && category !== 'Все') {
      result = result.filter(g => g.category === category);
    }

    // Поиск по названию
    if (search) {
      const searchLower = search.toLowerCase();
      result = result.filter(g =>
        g.title.toLowerCase().includes(searchLower) ||
        g.description.toLowerCase().includes(searchLower)
      );
    }

    // Сортировка: Premium всегда первый, VIP второй, остальные по дате
    result.sort((a, b) => {
      const aIsPremium = a.giveawayCategory === 'Premium';
      const bIsPremium = b.giveawayCategory === 'Premium';
      const aIsVIP = a.giveawayCategory === 'VIP';
      const bIsVIP = b.giveawayCategory === 'VIP';

      // Premium всегда первый
      if (aIsPremium && !bIsPremium) return -1;
      if (!aIsPremium && bIsPremium) return 1;

      // VIP второй (после Premium)
      if (aIsVIP && !bIsPremium) return -1;
      if (bIsVIP && !aIsPremium) return 1;

      // Если оба не Premium/VIP или оба одинаковые, сортируем по дате
      if (sort === 'endDate') {
        return new Date(a.endDate).getTime() - new Date(b.endDate).getTime();
      } else if (sort === 'createdAt') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      return 0;
    });

    return result;
  },

  // Получить активные розыгрыши
  getActive: async () => {
    await simulateDelay();
    return giveaways.filter(g => g.isActive);
  },

  // Получить по ID
  getById: async (id: string) => {
    await simulateDelay();
    console.log('Mock getById - searching for ID:', id);
    console.log('Mock getById - available IDs:', giveaways.map(g => g.id));
    const giveaway = giveaways.find(g => g.id === id);
    if (!giveaway) {
      console.error('Mock getById - giveaway not found for ID:', id);
      throw new Error('Розыгрыш не найден');
    }
    console.log('Mock getById - found giveaway:', giveaway.title);
    return giveaway;
  },

  // Создать розыгрыш
  create: async (data: import('../types').GiveawayCreateInput) => {
    await simulateDelay();
    
    // Логика Premium/VIP: если создаётся Premium, старый Premium становится VIP
    let giveawayCategoryToUse = data.giveawayCategory || 'Standard';
    
    if (giveawayCategoryToUse === 'Premium') {
      // Найти текущий Premium розыгрыш
      const existingPremium = giveaways.find(g => g.giveawayCategory === 'Premium');
      
      // Если есть Premium, меняем его на VIP
      if (existingPremium) {
        existingPremium.giveawayCategory = 'VIP';
        existingPremium.updatedAt = new Date().toISOString();
      }
    }
    
    const newGiveaway: Giveaway = {
      id: generateId(),
      ...data,
      giveawayCategory: giveawayCategoryToUse,
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    giveaways.unshift(newGiveaway);
    return newGiveaway;
  },

  // Обновить розыгрыш
  update: async (id: string, data: import('../types').GiveawayUpdateInput) => {
    await simulateDelay();
    
    // Логика Premium/VIP: если устанавливается Premium, старый Premium становится VIP
    if (data.giveawayCategory === 'Premium') {
      // Найти текущий Premium розыгрыш (исключая текущий)
      const existingPremium = giveaways.find(g => g.giveawayCategory === 'Premium' && g.id !== id);
      
      // Если есть другой Premium, меняем его на VIP
      if (existingPremium) {
        existingPremium.giveawayCategory = 'VIP';
        existingPremium.updatedAt = new Date().toISOString();
      }
    }
    
    const index = giveaways.findIndex(g => g.id === id);
    if (index === -1) {
      throw new Error('Розыгрыш не найден');
    }
    giveaways[index] = { ...giveaways[index], ...data, updatedAt: new Date().toISOString() };
    return giveaways[index];
  },

  // Удалить розыгрыш
  delete: async (id: string) => {
    await simulateDelay();
    const index = giveaways.findIndex(g => g.id === id);
    if (index === -1) {
      throw new Error('Розыгрыш не найден');
    }
    giveaways.splice(index, 1);
  },
};

// Mock Auth API
const registeredUsers: Array<{ id: string; login: string; password: string; createdAt: string }> = [
  { id: generateId(), login: 'admin', password: 'admin123', createdAt: new Date().toISOString() }
];

export const mockAuthApi = {
  login: async (credentials: import('../types').AuthCredentials) => {
    await simulateDelay();
    const user = registeredUsers.find(u => u.login === credentials.login && u.password === credentials.password);
    if (user) {
      const token = 'mock_jwt_token_' + generateId();
      return { token, admin: { id: user.id, login: user.login, createdAt: user.createdAt } };
    }
    throw new Error('Неверный логин или пароль');
  },

  register: async (credentials: import('../types').RegisterCredentials) => {
    await simulateDelay();
    const existingUser = registeredUsers.find(u => u.login === credentials.login);
    if (existingUser) {
      throw new Error('Пользователь с таким логином уже существует');
    }
    const newUser = {
      id: generateId(),
      login: credentials.login,
      password: credentials.password,
      createdAt: new Date().toISOString()
    };
    registeredUsers.push(newUser);
    const token = 'mock_jwt_token_' + generateId();
    return { token, admin: { id: newUser.id, login: newUser.login, createdAt: newUser.createdAt } };
  },

  logout: () => {
    // Ничего не делаем в mock режиме
  },

  check: async () => {
    await simulateDelay();
    return registeredUsers[0];
  },
};

// Mock Upload API
export const mockUploadApi = {
  uploadImage: async (_file: File) => {
    await simulateDelay();
    // Возвращаем URL заглушки
    return `https://images.unsplash.com/photo-${generateId()}?w=600&h=400&fit=crop`;
  },
};

// Mock User API (анонимная авторизация пользователей)
const mockUsers: Array<import('../types').User & { secretKey: string }> = [
  // Предзаполненные тестовые пользователи
  {
    id: 'test-user-001',
    publicId: 'GW-0000-0000-0001',
    deviceLimit: 0,
    createdAt: new Date().toISOString(),
    secretKey: 'test-secret-key-001',
  },
  {
    id: 'test-user-002',
    publicId: 'GW-0000-0000-0002',
    deviceLimit: 0,
    createdAt: new Date().toISOString(),
    secretKey: 'test-secret-key-002',
  },
  {
    id: 'test-user-003',
    publicId: 'GW-0000-0000-0003',
    deviceLimit: 0,
    createdAt: new Date().toISOString(),
    secretKey: 'test-secret-key-003',
  },
];

export const mockUserApi = {
  register: async (): Promise<import('../types').RegisterResponse> => {
    await simulateDelay();
    
    // Генерация Public ID формата GW-XXXX-YYYY-ZZZZ
    const generatePublicId = () => {
      const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      const segment = () => {
        let result = '';
        for (let i = 0; i < 4; i++) {
          result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
      };
      return `GW-${segment()}-${segment()}-${segment()}`;
    };
    
    // Генерация Secret Key (64 hex символа)
    const generateSecretKey = () => {
      const chars = '0123456789abcdef';
      let result = '';
      for (let i = 0; i < 64; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      return result;
    };
    
    const publicId = generatePublicId();
    const secretKey = generateSecretKey();
    
    const user: import('../types').User & { secretKey: string } = {
      id: generateId(),
      publicId,
      deviceLimit: 0,
      createdAt: new Date().toISOString(),
      secretKey,
    };
    
    mockUsers.push(user);
    
    const token = 'mock_jwt_token_' + generateId();
    
    // Генерация QR-кода (заглушка)
    const qrCode = `data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==`;
    
    return {
      token,
      user: {
        id: user.id,
        publicId: user.publicId,
        deviceLimit: user.deviceLimit,
        createdAt: user.createdAt,
      },
      secretKey: user.secretKey,
      qrCode,
    };
  },

  login: async (publicId: string): Promise<import('../types').LoginResponse> => {
    await simulateDelay();

    const user = mockUsers.find(u => u.publicId === publicId);

    if (!user) {
      // Пользователь не найден - ошибка
      throw new Error('Пользователь с таким ID не найден. Сначала создайте аккаунт.');
    }

    const token = 'mock_jwt_token_' + generateId();

    return {
      token,
      user: {
        id: user.id,
        publicId: user.publicId,
        deviceLimit: user.deviceLimit,
        createdAt: user.createdAt,
      },
    };
  },

  getMe: async (): Promise<import('../types').LoginResponse['user']> => {
    await simulateDelay();
    
    if (mockUsers.length === 0) {
      throw new Error('Пользователь не найден');
    }
    
    const user = mockUsers[0];
    
    return {
      id: user.id,
      publicId: user.publicId,
      deviceLimit: user.deviceLimit,
      createdAt: user.createdAt,
    };
  },

  updateSettings: async (settings: import('../types').UserSettings): Promise<import('../types').LoginResponse['user']> => {
    await simulateDelay();
    
    if (mockUsers.length === 0) {
      throw new Error('Пользователь не найден');
    }
    
    const user = mockUsers[0];
    if (settings.deviceLimit !== undefined) {
      user.deviceLimit = settings.deviceLimit;
    }
    
    return {
      id: user.id,
      publicId: user.publicId,
      deviceLimit: user.deviceLimit,
      createdAt: user.createdAt,
    };
  },

  deleteAccount: (): void => {
    mockUsers.splice(0, mockUsers.length);
  },
};

// Mock Suggestions API (предложения розыгрышей)
export const mockSuggestionsApi = {
  create: async (_data: import('../types').SuggestionCreateInput) => {
    await simulateDelay();
    
    return {
      message: 'Предложение отправлено на проверку',
      suggestion: {
        id: generateId(),
        status: 'pending' as const,
        createdAt: new Date().toISOString(),
      },
    };
  },

  getUserSuggestions: async (): Promise<import('../types').Suggestion[]> => {
    await simulateDelay();
    return [];
  },
};

// Имитация задержки сети (300-700ms)
function simulateDelay() {
  const delay = Math.random() * 400 + 300;
  return new Promise(resolve => setTimeout(resolve, delay));
}

// Флаг использования mock-режима
// Изменено для продакшена: false = работа с реальным backend
export const MOCK_MODE = false;
