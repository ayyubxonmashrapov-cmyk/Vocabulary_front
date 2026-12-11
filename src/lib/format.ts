/** Sana/vaqtni o'zbekcha ko'rinishda formatlash yordamchilari. */

const UZ_MONTHS = [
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

function toDate(value: string | number | Date | null | undefined): Date | null {
  if (value === null || value === undefined || value === '') return null;
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** `2000-01-31` → `31-yanvar, 2000` */
export function formatDate(value: string | number | Date | null | undefined): string {
  const d = toDate(value);
  if (!d) return '—';
  return `${d.getDate()}-${UZ_MONTHS[d.getMonth()]}, ${d.getFullYear()}`;
}

/** Sana + vaqt: `31-yanvar, 2000 · 14:05` */
export function formatDateTime(value: string | number | Date | null | undefined): string {
  const d = toDate(value);
  if (!d) return '—';
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${formatDate(d)} · ${hh}:${mm}`;
}

/**
 * `<input type="date">` uchun `YYYY-MM-DD`. `YYYY-MM-DD…` bilan boshlanadigan satr (masalan
 * backend'dan kelgan `birthDate: "2000-01-31T00:00:00.000Z"`) kalendar sana sifatida olinadi —
 * vaqt mintaqasi siljishisiz. Qolganlari mahalliy vaqt bo'yicha.
 */
export function toDateInputValue(value: string | number | Date | null | undefined): string {
  if (typeof value === 'string') {
    const m = /^(\d{4}-\d{2}-\d{2})/.exec(value);
    if (m) return m[1];
  }
  const d = toDate(value);
  if (!d) return '';
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

/** `YYYY-MM-DD` sana bugundan keyin emasmi (tug'ilgan sana validatsiyasi uchun). */
export function isNotFutureDate(value: string): boolean {
  const d = new Date(`${value}T00:00:00`);
  if (Number.isNaN(d.getTime())) return false;
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  return d <= today;
}

/** `{ firstName: 'Ali', lastName: 'Valiyev' }` → `Ali Valiyev` */
export function fullName(u: { firstName: string; lastName: string }): string {
  return `${u.firstName} ${u.lastName}`.trim();
}

/** Ism-familiyadan bosh harflar: `Ali Valiyev` → `AV` */
export function initials(...parts: Array<string | null | undefined>): string {
  return (
    parts
      .filter(Boolean)
      .map((p) => p!.trim()[0] ?? '')
      .join('')
      .slice(0, 2)
      .toUpperCase() || '?'
  );
}

/** Sonlarni bo'shliq bilan guruhlash: 12500 → `12 500` */
export function formatNumber(n: number | null | undefined): string {
  if (n === null || n === undefined) return '—';
  return String(Math.trunc(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}
