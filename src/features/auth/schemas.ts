import { z } from 'zod';
import { isNotFutureDate } from '@/lib/format';

/** Backend SignInDto: username (trim+lowercase), password — bo'sh bo'lmasin. */
export const signinSchema = z.object({
  username: z
    .string()
    .trim()
    .min(1, 'Username kiriting')
    .max(64, 'Username 64 belgidan oshmasin')
    .transform((v) => v.toLowerCase()),
  password: z.string().min(1, 'Parol kiriting').max(64, 'Parol 64 belgidan oshmasin'),
});
export type SigninValues = z.input<typeof signinSchema>;

/** Backend SignUpDto bilan mos (parol uchun frontendda min 8 — ChangePasswordDto bilan bir xil). */
export const signupSchema = z
  .object({
    username: z
      .string()
      .trim()
      .transform((v) => v.toLowerCase())
      .pipe(
        z
          .string()
          .min(3, 'Kamida 3 ta belgi')
          .max(64, "Ko'pi bilan 64 ta belgi")
          .regex(/^[a-z0-9_.]{3,64}$/, "Faqat lotin harflari, raqamlar, '_' va '.' ruxsat etiladi"),
      ),
    firstName: z.string().trim().min(1, 'Ismingizni kiriting').max(32, "Ko'pi bilan 32 ta belgi"),
    lastName: z
      .string()
      .trim()
      .min(1, 'Familiyangizni kiriting')
      .max(32, "Ko'pi bilan 32 ta belgi"),
    gender: z.enum(['male', 'female'], { errorMap: () => ({ message: 'Jinsni tanlang' }) }),
    birthDate: z
      .string()
      .min(1, "Tug'ilgan sanani kiriting")
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Sana noto'g'ri")
      .refine(isNotFutureDate, "Tug'ilgan sana kelajakda bo'lishi mumkin emas"),
    phoneNumber: z
      .string()
      .trim()
      .max(32, "Ko'pi bilan 32 ta belgi")
      .refine((v) => v === '' || /^\+?[0-9\s()-]{7,32}$/.test(v), "Telefon raqami noto'g'ri")
      .optional()
      .transform((v) => (v ? v.replace(/[\s()-]/g, '') : undefined)),
    password: z
      .string()
      .min(8, 'Parol kamida 8 ta belgidan iborat bo‘lsin')
      .max(64, "Ko'pi bilan 64 ta belgi"),
    confirmPassword: z.string().min(1, 'Parolni takrorlang'),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Parollar mos emas',
  });
export type SignupValues = z.input<typeof signupSchema>;
export type SignupOutput = z.output<typeof signupSchema>;
