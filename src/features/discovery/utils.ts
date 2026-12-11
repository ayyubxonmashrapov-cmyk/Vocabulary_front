import { CEFR_LEVELS, type CefrLevel } from '@/api/types';
import { formatDate } from '@/lib/format';

/**
 * Backend `normalizeText()` ning frontend nusxasi (Vocabulary/src/common/helper/normalize.ts):
 * o‘ oʻ o’ o` ʼ … → o', trim, bo'shliqlarni qisqartirish, kichik harf.
 */
export const APOSTROPHE_VARIANTS = /[‘’ʻʼʹ`´′‛]/g;

export function normalizeText(value: string): string {
  return value
    .normalize('NFC')
    .replace(APOSTROPHE_VARIANTS, "'")
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

/** Tarixga yoziladigan "ma'noli" so'rov: normalizatsiyadan keyin kamida 2 belgi */
export const MIN_RECORD_LENGTH = 2;

export function isMeaningfulQuery(q: string): boolean {
  return normalizeText(q).length >= MIN_RECORD_LENGTH;
}

/**
 * `text` ichida `query` (normalizatsiya qilingan holda) qayerda uchrashini topadi.
 * Belgima-belgi solishtiriladi (apostrof + kichik harf), shuning uchun indekslar asl matnga mos keladi.
 */
export function findMatch(text: string, query: string): [number, number] | null {
  const q = normalizeText(query);
  if (!q) return null;
  const folded = Array.from(text, (ch) => {
    const lower = ch.replace(APOSTROPHE_VARIANTS, "'").toLowerCase();
    return lower.length === 1 ? lower : ch;
  }).join('');
  if (folded.length !== text.length) return null;
  const idx = folded.indexOf(q);
  return idx < 0 ? null : [idx, idx + q.length];
}

const dayFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Tashkent',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** Toshkent bo'yicha bugungi sana: 'YYYY-MM-DD' (backend `tashkentDay()` bilan bir xil) */
export function tashkentToday(now: Date = new Date()): string {
  return dayFormatter.format(now);
}

/** URL'dagi `cefr=a1,b2` → ['a1','b2'] (noto'g'ri qiymatlar tashlanadi, tartib CEFR bo'yicha) */
export function parseCefr(raw: string | null): CefrLevel[] {
  if (!raw) return [];
  const set = new Set(raw.toLowerCase().split(','));
  return CEFR_LEVELS.filter((l) => set.has(l));
}

const UNITS: [number, string][] = [
  [60, 'daqiqa'],
  [3600, 'soat'],
  [86400, 'kun'],
  [604800, 'hafta'],
  [2592000, 'oy'],
  [31536000, 'yil'],
];

/**
 * "5 daqiqa oldin", "kecha" kabi nisbiy vaqt. `Intl.RelativeTimeFormat('uz')` ishlatilmaydi:
 * Chrome'ning ICU ma'lumotida uz lokali yo'q va u "-1 min" / "yesterday" qaytaradi.
 */
export function timeAgo(iso: string, now: number = Date.now()): string {
  const diff = (new Date(iso).getTime() - now) / 1000;
  if (Number.isNaN(diff)) return '—';
  const abs = Math.abs(diff);
  if (abs < 45) return 'hozirgina';
  let unit = UNITS[0];
  for (const u of UNITS) if (abs >= u[0]) unit = u;
  const n = Math.max(1, Math.round(abs / unit[0]));
  if (unit[1] === 'kun' && n === 1) return diff < 0 ? 'kecha' : 'ertaga';
  return diff < 0 ? `${n} ${unit[1]} oldin` : `${n} ${unit[1]}dan so'ng`;
}

/** 'YYYY-MM-DD' → `9-dekabr, 2026` (mahalliy yarim tun sifatida o'qiladi — kun siljimaydi) */
export function formatDay(day: string): string {
  return formatDate(`${day}T00:00:00`);
}
