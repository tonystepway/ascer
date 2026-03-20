// Типы данных для приложения

// Категория розыгрыша (статус)
export type GiveawayCategory = 'Premium' | 'VIP' | 'Standard' | 'Archive';

export interface Giveaway {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  link: string;
  endDate: string;
  category: string;
  organizer: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  giveawayCategory?: GiveawayCategory; // Категория статуса розыгрыша
}

export interface GiveawayCreateInput {
  title: string;
  description: string;
  imageUrl: string;
  link: string;
  endDate: string;
  category: string;
  organizer: string;
  giveawayCategory?: GiveawayCategory;
}

export interface GiveawayUpdateInput {
  title?: string;
  description?: string;
  imageUrl?: string;
  link?: string;
  endDate?: string;
  category?: string;
  organizer?: string;
  isActive?: boolean;
  giveawayCategory?: GiveawayCategory;
}

export interface Admin {
  id: string;
  login: string;
  createdAt: string;
}

export interface AuthCredentials {
  login: string;
  password: string;
}

export interface RegisterCredentials {
  login: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  admin: Admin;
}

// ============================================
// Типы для анонимной авторизации пользователя
// ============================================

export interface User {
  id: string;
  publicId: string;
  deviceLimit: number;
  lastLoginAt?: string;
  createdAt: string;
  avatarId?: number | null;  // Выбранная аватарка (1-20)
}

export interface RegisterResponse {
  token: string;
  user: User;
  secretKey: string;
  qrCode: string;  // Base64 PNG data URL
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface UserAuthCredentials {
  publicId: string;
}

export interface UserSettings {
  deviceLimit?: number;
}

export type Category =
  | 'Все'
  | 'ВКонтакте'
  | 'Telegram'
  | 'YouTube'
  | 'TikTok'
  | 'Twitch'
  | 'Другое';

// ============================================
// Типы для предложений розыгрышей
// ============================================

export interface Suggestion {
  id: string;
  userId?: string | null;
  userPublicId?: string | null;
  link: string;
  comment?: string | null;
  status: 'pending' | 'reviewed' | 'added' | 'rejected';
  createdAt: string;
  reviewedAt?: string | null;
  adminId?: string | null;
}

export interface SuggestionCreateInput {
  link: string;
  comment?: string | null;
}
