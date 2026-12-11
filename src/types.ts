export type BotModuleKey =
  | 'kino'
  | 'orqaFon'
  | 'musiqa'
  | 'media'
  | 'kitoblar'
  | 'dokon'
  | 'taom'
  | 'taksi'
  | 'prava';

export interface TelegramUser {
  id: number;
  firstName: string;
  username?: string;
}

export interface BotConfig {
  botName: string;
  botUsername: string;
  welcomeText: string;
  channelUsername: string;
  channelUrl: string;
  requireSubscription: boolean;
  bgMusicEnabled: boolean;
  enabledModules: Record<BotModuleKey, boolean>;
}

export interface MovieItem {
  id: string;
  code: string;
  title: string;
  genre: string;
  year: number;
  rating: number;
  duration: string;
  language: string;
  posterUrl: string;
  videoUrl?: string;
  description: string;
  views: number;
}

export type WallpaperPattern = 'waves' | 'grid' | 'orbs' | 'peaks' | 'rings';

export interface WallpaperItem {
  id: string;
  code: string;
  title: string;
  category: 'Minimalist' | 'Tabiat' | 'Kosmika' | 'Abstrakt' | 'Shahar';
  palette: [string, string, string];
  pattern: WallpaperPattern;
  resolution: string;
  downloads: number;
}

export interface TrackItem {
  id: string;
  title: string;
  artist: string;
  duration: string;
  category: string;
  plays: number;
  bpm: number;
  notes: number[];
}

export interface BookItem {
  id: string;
  title: string;
  author: string;
  genre: string;
  pages: number;
  format: 'PDF / EPUB' | 'Audiokitob';
  excerpt: string;
}

export interface ProductItem {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  specs: string;
  imageUrl: string;
}

export interface FoodItem {
  id: string;
  name: string;
  restaurant: string;
  price: number;
  prepTime: string;
  description: string;
  imageUrl: string;
}

export interface PravaQuestion {
  id: string;
  signType: 'stop' | 'speed60' | 'pedestrian' | 'no_entry' | 'priority';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export type OrderType = 'taom' | 'taksi' | 'dokon';
export type OrderStatus = 'yangi' | 'jarayonda' | 'yetkazildi' | 'bekor';

export interface OrderItem {
  id: string;
  type: OrderType;
  title: string;
  customerName: string;
  phone: string;
  address: string;
  totalPrice: number;
  status: OrderStatus;
  createdAt: string;
}

export interface BotDatabase {
  config: BotConfig;
  movies: MovieItem[];
  wallpapers: WallpaperItem[];
  tracks: TrackItem[];
  books: BookItem[];
  products: ProductItem[];
  foods: FoodItem[];
  pravaQuestions: PravaQuestion[];
  orders: OrderItem[];
}

export interface MediaInspectResult {
  platform: 'Instagram' | 'TikTok' | 'YouTube' | 'Snapchat';
  title: string;
  author: string;
  duration: string;
  originalUrl: string;
  formats: Array<{
    id: string;
    label: string;
    quality: string;
    size: string;
    type: 'video' | 'audio';
  }>;
}

export interface BotStatusInfo {
  mode: 'live' | 'simulator';
  connected: boolean;
  botUsername: string | null;
}
