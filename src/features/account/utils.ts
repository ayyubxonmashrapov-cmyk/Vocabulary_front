/* ------------------------------------------------------------------ */
/* Avatar                                                              */
/* ------------------------------------------------------------------ */

/** Backend avatar-upload.ts bilan mos: jpeg/png/webp, maks. 2MB. */
export const AVATAR_MAX_SIZE = 2 * 1024 * 1024;
export const AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const AVATAR_ACCEPT = AVATAR_TYPES.join(',');

/** Fayl yaroqli bo'lsa `null`, aks holda o'zbekcha xato matni. */
export function validateAvatarFile(file: File): string | null {
  if (!(AVATAR_TYPES as readonly string[]).includes(file.type)) {
    return 'Faqat JPEG, PNG yoki WEBP formatdagi rasm yuklash mumkin';
  }
  if (file.size > AVATAR_MAX_SIZE) {
    return `Fayl hajmi ${formatBytes(file.size)}. Ruxsat etilgan maksimal hajm 2 MB`;
  }
  return null;
}

/** 1536 → `1.5 KB` */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/* ------------------------------------------------------------------ */
/* Nisbiy vaqt                                                         */
/* ------------------------------------------------------------------ */

const UNITS: [number, string][] = [
  [60, 'soniya'],
  [60, 'daqiqa'],
  [24, 'soat'],
  [30, 'kun'],
  [12, 'oy'],
  [Number.POSITIVE_INFINITY, 'yil'],
];

/** `3 soat oldin`, `5 kundan so'ng`, `hozirgina` */
export function formatRelative(value: string | Date, now: Date = new Date()): string {
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  let diff = (d.getTime() - now.getTime()) / 1000;
  const future = diff > 0;
  diff = Math.abs(diff);
  if (diff < 45) return future ? 'bir necha soniyadan so‘ng' : 'hozirgina';
  for (const [step, unit] of UNITS) {
    if (diff < step) {
      const n = Math.max(1, Math.round(diff));
      return future ? `${n} ${unit}dan so‘ng` : `${n} ${unit} oldin`;
    }
    diff /= step;
  }
  return '—';
}

/* ------------------------------------------------------------------ */
/* Parol kuchi                                                         */
/* ------------------------------------------------------------------ */

export interface PasswordStrength {
  /** 0–4 */
  score: number;
  label: string;
  tone: 'destructive' | 'warning' | 'success';
  tips: string[];
}

const STRENGTH_LABELS = ['Juda zaif', 'Zaif', "O'rtacha", 'Yaxshi', 'Kuchli'];

/** Oddiy evristika: uzunlik, harf registri, raqam, belgi. */
export function getPasswordStrength(password: string): PasswordStrength {
  const tips: string[] = [];
  let score = 0;
  if (password.length >= 8) score++;
  else tips.push('kamida 8 ta belgi');
  if (password.length >= 12) score++;
  else if (password.length >= 8) tips.push('12 va undan ortiq belgi');
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  else tips.push('katta va kichik harflar');
  if (/\d/.test(password)) score++;
  else tips.push('raqam');
  if (/[^A-Za-z0-9]/.test(password)) score++;
  else tips.push('maxsus belgi (!, @, # …)');

  // 8 tadan qisqa parol baribir backend tomonidan rad etiladi
  if (password.length < 8) score = Math.min(score, 1);
  score = Math.min(score, 4);

  return {
    score,
    label: STRENGTH_LABELS[score],
    tone: score <= 1 ? 'destructive' : score === 2 ? 'warning' : 'success',
    tips,
  };
}
