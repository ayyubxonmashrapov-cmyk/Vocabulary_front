import type { Paginated } from '@/api/types';

/** Backend `position` chegarasi (DTO: `@Max(10000)`). */
export const MAX_POSITION = 10000;

/** Taksonomiya ro'yxatlari bitta so'rovda to'liq olinadi (backend `limit` ≤ 100). */
export const FULL_LIST_LIMIT = 100;

/** Select qiymatini raqamga aylantirish: `register('languageId', { setValueAs: toId })`. */
export const toId = (v: unknown): number | undefined =>
  v === '' || v === null || v === undefined ? undefined : Number(v);

/**
 * Yangi yozuv uchun keyingi `position`: ro'yxat oxiridagi (eng katta) pozitsiya + 1.
 * Backend `position asc, id asc` tartibida qaytaradi, shuning uchun oxirgi sahifadagi
 * bitta yozuvni olish kifoya (ro'yxat 100 tadan ko'p bo'lsa ham to'g'ri ishlaydi).
 */
export async function nextPosition<F extends object>(
  list: (query: F & { page: number; limit: number }) => Promise<Paginated<{ position: number }>>,
  filter: F,
): Promise<number> {
  const head = await list({ ...filter, page: 1, limit: 1 });
  const total = head.meta.total;
  if (!total) return 1;
  const tail = total === 1 ? head : await list({ ...filter, page: total, limit: 1 });
  return Math.min(MAX_POSITION, (tail.items[0]?.position ?? total) + 1);
}

/** Mijoz tomonida filtrlangan massivni `ResourceTable` kutgan ko'rinishga keltiradi. */
export function asPage<T>(items: T[]): Paginated<T> {
  return {
    items,
    meta: { total: items.length, page: 1, limit: Math.max(items.length, 1), totalPages: 1 },
  };
}

/** Katta-kichik harfga qaramay qidirish (bir nechta maydon bo'yicha). */
export function matches(search: string, ...fields: Array<string | null | undefined>): boolean {
  const q = search.trim().toLocaleLowerCase();
  if (!q) return true;
  return fields.some((f) => f?.toLocaleLowerCase().includes(q));
}
