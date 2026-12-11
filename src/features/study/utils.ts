import type { CefrLevel } from '@/api/types';
import type { CardState, QuestionType, QuizMode, QuizSource, ReviewGrade } from './types';

/** Baho tugmalari: tartib = klaviatura 1–4 */
export const GRADE_META: Record<
  ReviewGrade,
  { label: string; key: string; tone: string; className: string; hint: string }
> = {
  again: {
    label: 'Qayta',
    key: '1',
    hint: 'Eslay olmadim',
    tone: 'border-destructive/40 bg-destructive-soft text-destructive',
    className:
      'border-destructive/40 bg-destructive-soft text-destructive hover:bg-destructive hover:text-destructive-foreground',
  },
  hard: {
    label: 'Qiyin',
    key: '2',
    hint: 'Qiynalib esladim',
    tone: 'border-warning/40 bg-warning-soft text-warning',
    className:
      'border-warning/40 bg-warning-soft text-warning hover:bg-warning hover:text-warning-foreground',
  },
  good: {
    label: 'Yaxshi',
    key: '3',
    hint: 'Esladim',
    tone: 'border-primary/40 bg-primary-soft text-primary',
    className:
      'border-primary/40 bg-primary-soft text-primary hover:bg-primary hover:text-primary-foreground',
  },
  easy: {
    label: 'Oson',
    key: '4',
    hint: 'Juda oson',
    tone: 'border-success/40 bg-success-soft text-success',
    className:
      'border-success/40 bg-success-soft text-success hover:bg-success hover:text-success-foreground',
  },
};

export const CARD_STATE_LABELS: Record<CardState, string> = {
  new: 'Yangi',
  learning: "O'rganilmoqda",
  mature: "O'zlashtirilgan",
};

export const MODE_LABELS: Record<QuizMode, string> = {
  word_to_meaning: "So'z → ma'no",
  meaning_to_word: "Ma'no → so'z",
  typing: "Yozish (ma'no → so'z)",
  mixed: 'Aralash',
};

export const MODE_DESCRIPTIONS: Record<QuizMode, string> = {
  word_to_meaning: "So'zni ko'rib, to'g'ri ma'nosini tanlang",
  meaning_to_word: "Ma'noni o'qib, to'g'ri so'zni tanlang",
  typing: "Ma'noga mos so'zni o'zingiz yozing",
  mixed: 'Har xil turdagi savollar',
};

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  word_to_meaning: "Ma'nosini tanlang",
  meaning_to_word: "So'zni tanlang",
  typing: "So'zni yozing",
};

export const SOURCE_LABELS: Record<QuizSource, string> = {
  saved: "Saqlangan so'zlarim",
  list: "Ro'yxat",
  srs: 'Takrorlash kartalari',
  dictionary: "Lug'at",
};

export const QUIZ_MODES: QuizMode[] = ['word_to_meaning', 'meaning_to_word', 'typing', 'mixed'];
export const QUIZ_SOURCES: QuizSource[] = ['saved', 'list', 'srs', 'dictionary'];
export const QUIZ_COUNTS = [5, 10, 15, 20];

export const cefrLabel = (c: CefrLevel | string) => c.toUpperCase();

/** Keyingi takrorlash oralig'i: 0 → "10 daq", 1 → "1 kun", 45 → "1,5 oy" */
export function formatInterval(days: number): string {
  if (days <= 0) return '10 daq';
  if (days < 30) return `${days} kun`;
  if (days < 365) {
    const m = Math.round((days / 30) * 10) / 10;
    return `${String(m).replace('.', ',')} oy`;
  }
  const y = Math.round((days / 365) * 10) / 10;
  return `${String(y).replace('.', ',')} yil`;
}

export function formatDuration(ms: number | null | undefined): string {
  if (!ms || ms < 0) return '—';
  const s = Math.round(ms / 1000);
  const m = Math.floor(s / 60);
  return m > 0 ? `${m} daq ${s % 60} s` : `${s} s`;
}

export const percent = (part: number, total: number) =>
  total > 0 ? Math.round((part / total) * 100) : 0;

/* ----------------------- Kalendar (heatmap) ----------------------- */

const DAY_MS = 86_400_000;
const toUtc = (day: string) => Date.parse(`${day}T00:00:00Z`);
const fromUtc = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export const addDays = (day: string, n: number) => fromUtc(toUtc(day) + n * DAY_MS);

/** Dushanba = 0 … Yakshanba = 6 */
export const weekdayMon0 = (day: string) => (new Date(toUtc(day)).getUTCDay() + 6) % 7;

export const UZ_MONTHS_SHORT = [
  'Yan',
  'Fev',
  'Mar',
  'Apr',
  'May',
  'Iyn',
  'Iyl',
  'Avg',
  'Sen',
  'Okt',
  'Noy',
  'Dek',
];
export const UZ_WEEKDAYS_SHORT = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'];

/** "2026-12-09" → "9-dekabr" */
export function formatDay(day: string): string {
  const months = [
    'yanvar',
    'fevral',
    'mart',
    'aprel',
    'may',
    'iyun',
    'iyul',
    'avgust',
    'sentabr',
    'oktabr',
    'noyabr',
    'dekabr',
  ];
  const [, m, d] = day.split('-').map(Number);
  return `${d}-${months[m - 1]}`;
}

/** `today` bilan tugaydigan `n` kunlik ro'yxat (o'sish tartibida) */
export function lastDays(today: string, n: number): string[] {
  return Array.from({ length: n }, (_, i) => addDays(today, i - (n - 1)));
}

/** XP → 0..4 daraja (kunlik maqsadga nisbatan) */
export function heatLevel(xp: number, goal: number): 0 | 1 | 2 | 3 | 4 {
  if (xp <= 0) return 0;
  const r = xp / Math.max(1, goal);
  if (r >= 2) return 4;
  if (r >= 1) return 3;
  if (r >= 0.5) return 2;
  return 1;
}

/** Ekrandagi fokus matn kiritish maydonida bo'lsa klaviatura yorliqlari ishlamaydi */
export function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}
