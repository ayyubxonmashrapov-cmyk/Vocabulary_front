/**
 * localStorage uchun xavfsiz o'ramlar: private rejim yoki bloklangan saytda
 * xato chiqmasligi uchun har bir murojaat try/catch ichida.
 */
export const storage = {
  get(key: string): string | null {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string): void {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      /* e'tiborsiz */
    }
  },
  remove(key: string): void {
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* e'tiborsiz */
    }
  },
};
