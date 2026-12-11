import type {TelegramUser} from '../types';

interface TelegramWebAppWindow extends Window {
  Telegram?: {
    WebApp?: {
      ready?: () => void;
      expand?: () => void;
      initDataUnsafe?: {
        user?: {
          id: number;
          first_name?: string;
          last_name?: string;
          username?: string;
        };
      };
    };
  };
}

export function getTelegramUser(): TelegramUser {
  if (typeof window !== 'undefined') {
    const tg = (window as TelegramWebAppWindow).Telegram?.WebApp;
    tg?.ready?.();
    tg?.expand?.();
    const user = tg?.initDataUnsafe?.user;
    if (user && user.id) {
      return {
        id: user.id,
        firstName: user.first_name || 'Telegram Foydalanuvchi',
        username: user.username ? `@${user.username}` : undefined,
      };
    }
  }
  return {
    id: 77001122,
    firstName: 'Telegram Foydalanuvchi',
    username: '@telegram_user',
  };
}
