import type { CefrLevel } from '@/api/types';
import type { BadgeVariant } from '@/components/ui';

/** CEFR izohlari (dictionary feature'dagi bilan bir xil; feature'lar bir-birining ichki fayllarini import qilmaydi) */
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

/** Bosh sahifadagi "Yaqinda ko'rilganlar" soni */
export const HOME_RECENT_LIMIT = 6;
/** Autocomplete'da bo'sh maydonda ko'rsatiladigan oxirgi qidiruvlar */
export const DROPDOWN_RECENT_LIMIT = 6;
/** /history sahifasidagi ro'yxatlar */
export const HISTORY_PAGE_LIMIT = 50;
