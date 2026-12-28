/**
 * Mehmon yulduzchani bosib, kirishni tanlaganda ma'no shu yerda kutib turadi va
 * kirgandan keyin saqlanadi (`PendingSave`). Faqat shu tab uchun va qisqa muddat.
 */
const KEY = 'lugat.pending-save';
const MAX_AGE_MS = 15 * 60 * 1000;

export function setPendingSave(meaningId: number) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ meaningId, at: Date.now() }));
  } catch {
    /* sessionStorage yopiq: kirgandan keyin foydalanuvchi o'zi saqlaydi */
  }
}

/** Kutayotgan ma'noni qaytaradi va o'chiradi (bir marta ishlatiladi) */
export function takePendingSave(): number | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    sessionStorage.removeItem(KEY);
    const { meaningId, at } = JSON.parse(raw) as { meaningId?: unknown; at?: unknown };
    if (typeof meaningId !== 'number' || typeof at !== 'number') return null;
    return Date.now() - at < MAX_AGE_MS ? meaningId : null;
  } catch {
    return null;
  }
}
