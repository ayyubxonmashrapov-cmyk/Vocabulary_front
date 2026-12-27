import { toast } from 'sonner';
import { setAuthFailureHandler } from '@/api/client';
import { AUTH_ME_KEY } from '@/features/auth/api';
import { queryClient } from './queryClient';

/**
 * Refresh rad etilganda (sessiya yo'q yoki tugagan) foydalanuvchi mehmonga aylanadi: ochiq
 * sahifalar ishlayveradi, hisob kerak bo'lganlarida `RequireAuth` kirishni taklif qiladi.
 * main.tsx'da bir marta chaqiriladi.
 */
export function installAuthBridge() {
  setAuthFailureHandler(() => {
    const hadSession = !!queryClient.getQueryData(AUTH_ME_KEY);
    queryClient.setQueryData(AUTH_ME_KEY, null);
    // Mehmonda ham har ochilishda refresh rad etiladi: xabar faqat sessiya haqiqatan tugaganda
    if (!hadSession) return;
    // Shaxsiy kesh keyingi kirishda tozalanadi (AuthProvider), mehmonga esa ko'rsatilmaydi
    toast.info('Sessiya tugadi. Davom etish uchun qaytadan kiring');
  });
}
