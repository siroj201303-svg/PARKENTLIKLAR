import type {BotModuleKey} from '../types';

export function formatSom(amount: number): string {
  return `${new Intl.NumberFormat('uz-UZ').format(amount).replace(/,/g, ' ')} so‘m`;
}

export function formatShortTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Hozir';
  return date.toLocaleTimeString('uz-UZ', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const MODULE_LABELS: Record<BotModuleKey, string> = {
  kino: 'Kino kodlari (320+)',
  orqaFon: 'Orqa fonlar (320+)',
  musiqa: 'Musiqa',
  media: 'Media yuklash',
  kitoblar: 'Kitoblar',
  dokon: 'Texnika do‘koni',
  taom: 'Taom yetkazish',
  taksi: 'Taksi chaqirish',
  prava: 'Prava testlari',
};
