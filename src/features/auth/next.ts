/** `next` parametri xavfsizmi (faqat ichki yo'l, `//evil.com` emas). */
export function safeNext(next: string | null | undefined, fallback = '/'): string {
  if (!next || !next.startsWith('/') || next.startsWith('//')) return fallback;
  return next;
}

/**
 * Foydalanuvchi o'zi chiqqanini belgilaydi: shunda `RequireAuth` `/login` ga `next`siz
 * yo'naltiradi (aks holda keyingi kirgan foydalanuvchi oldingi sahifaga — balki ruxsati
 * yo'q sahifaga — qaytarilardi). Muvaffaqiyatli kirishda qayta tiklanadi.
 */
let manualSignOut = false;
export const signOutIntent = {
  mark: () => {
    manualSignOut = true;
  },
  reset: () => {
    manualSignOut = false;
  },
  get active() {
    return manualSignOut;
  },
};
