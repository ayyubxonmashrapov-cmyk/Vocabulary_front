import { z } from 'zod';
import { isNotFutureDate } from '@/lib/format';

/** Telefon raqamidan bo'shliq, qavs va chiziqchalarni olib tashlaydi: `+998 (90) 123-45-67` → `+998901234567` */
export function normalizePhone(value: string) {
  return value.trim().replace(/[\s()-]/g, '');
}

/**
 * Backend UpdateMeDto (CreateUserDto dan Pick + Partial) bilan mos:
 * - username: trim + lowercase, 3–64, `^[a-z0-9_.]+$`
 * - firstName/lastName: trim, bo'sh emas, ≤32
 * - gender: male | female
 * - birthDate: YYYY-MM-DD (strict)
 * - phoneNumber: ≤32, `^\+?[0-9]{9,15}$` (bo'sh — raqamni o'chirish)
 *
 * Formada barcha maydonlar to'ldirilgan holda turadi; serverga faqat o'zgarganlari yuboriladi.
 */
export const profileSchema = z.object({
  username: z
    .string()
    .trim()
    .transform((v) => v.toLowerCase())
    .pipe(
      z
        .string()
        .min(3, 'Kamida 3 ta belgi')
        .max(64, "Ko'pi bilan 64 ta belgi")
        .regex(/^[a-z0-9_.]+$/, "Faqat lotin harflari, raqamlar, '_' va '.' ruxsat etiladi"),
    ),
  firstName: z.string().trim().min(1, 'Ismingizni kiriting').max(32, "Ko'pi bilan 32 ta belgi"),
  lastName: z.string().trim().min(1, 'Familiyangizni kiriting').max(32, "Ko'pi bilan 32 ta belgi"),
  gender: z.enum(['male', 'female'], { errorMap: () => ({ message: 'Jinsni tanlang' }) }),
  birthDate: z
    .string()
    .min(1, "Tug'ilgan sanani kiriting")
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Sana noto'g'ri")
    .refine(isNotFutureDate, "Tug'ilgan sana kelajakda bo'lishi mumkin emas"),
  phoneNumber: z
    .string()
    .max(32, "Ko'pi bilan 32 ta belgi")
    .transform(normalizePhone)
    .refine(
      (v) => v === '' || /^\+?[0-9]{9,15}$/.test(v),
      "Telefon raqami noto'g'ri (masalan: +998901234567)",
    ),
});
export type ProfileFormValues = z.input<typeof profileSchema>;
export type ProfileFormOutput = z.output<typeof profileSchema>;

/** Backend ChangePasswordDto: oldPassword (bo'sh emas, ≤64), newPassword (8–64, eskisidan farqli). */
export const passwordSchema = z
  .object({
    oldPassword: z.string().min(1, 'Joriy parolni kiriting').max(64, "Ko'pi bilan 64 ta belgi"),
    newPassword: z
      .string()
      .min(8, "Parol kamida 8 ta belgidan iborat bo'lsin")
      .max(64, "Ko'pi bilan 64 ta belgi"),
    confirmPassword: z.string().min(1, 'Yangi parolni takrorlang'),
  })
  .refine((v) => !v.oldPassword || v.newPassword !== v.oldPassword, {
    path: ['newPassword'],
    message: 'Yangi parol eski paroldan farq qilishi kerak',
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Parollar mos emas',
  });
export type PasswordFormValues = z.input<typeof passwordSchema>;
