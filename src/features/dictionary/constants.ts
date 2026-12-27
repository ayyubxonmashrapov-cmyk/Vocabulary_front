import type { CefrLevel } from '@/api/types';
import type { BadgeVariant } from '@/components/ui';

/** CEFR darajalari uchun izoh (title atributi) */
export const CEFR_LABELS: Record<CefrLevel, string> = {
  a1: "Boshlang'ich (A1)",
  a2: 'Elementar (A2)',
  b1: "O'rta (B1)",
  b2: "O'rtadan yuqori (B2)",
  c1: "Ilg'or (C1)",
  c2: 'Mukammal (C2)',
};

export const CEFR_VARIANTS: Record<CefrLevel, BadgeVariant> = {
  a1: 'success',
  a2: 'success',
  b1: 'primary',
  b2: 'primary',
  c1: 'warning',
  c2: 'warning',
};

/** Barcha faol lug'atlar ro'yxati. Bitta kalit: bosh sahifa va oflayn qidiruv bir so'rovni bo'lishadi */
export const ACTIVE_DICTIONARIES_QUERY = { isActive: true, limit: 100 };

/** Bosh sahifadagi qidiruv natijalari soni */
export const HOME_RESULTS_LIMIT = 10;

/** Backend `search` maksimal uzunligi */
export const SEARCH_MAX = 128;
