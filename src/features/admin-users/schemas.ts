import { z } from 'zod';
import { isNotFutureDate } from '@/lib/format';

/* ------------------------------------------------------------------ */
/* Foydalanuvchi — backend CreateUserDto / UpdateUserDto                */
/* ------------------------------------------------------------------ */

const username = z
  .string()
  .trim()
  .transform((v) => v.toLowerCase())
  .pipe(
    z
      .string()
      .min(3, 'Kamida 3 ta belgi')
      .max(64, "Ko'pi bilan 64 ta belgi")
      .regex(/^[a-z0-9_.]+$/, "Faqat lotin harflari, raqamlar, '_' va '.' ruxsat etiladi"),
  );

/** Bo'sh qatorga ruxsat beriladi ('' — "kiritilmagan"). Bo'shliq va qavslar olib tashlanadi. */
const phoneNumber = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s()-]/g, ''))
  .refine(
    (v) => v === '' || /^\+?[0-9]{9,15}$/.test(v),
    "Telefon raqami noto'g'ri (+998901234567)",
  );

const profileImage = z.string().trim().max(256, "Ko'pi bilan 256 ta belgi");

const password = z
  .string()
  .min(8, "Parol kamida 8 ta belgidan iborat bo'lsin")
  .max(64, "Ko'pi bilan 64 ta belgi");

const userBase = {
  username,
  firstName: z.string().trim().min(1, 'Ismni kiriting').max(32, "Ko'pi bilan 32 ta belgi"),
  lastName: z.string().trim().min(1, 'Familiyani kiriting').max(32, "Ko'pi bilan 32 ta belgi"),
  gender: z.enum(['male', 'female'], { errorMap: () => ({ message: 'Jinsni tanlang' }) }),
  birthDate: z
    .string()
    .min(1, "Tug'ilgan sanani kiriting")
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Sana noto'g'ri")
    .refine(isNotFutureDate, "Tug'ilgan sana kelajakda bo'lishi mumkin emas"),
  phoneNumber,
  profileImage,
};

export const userCreateSchema = z.object({
  ...userBase,
  password,
  roleIds: z.array(z.number().int().positive()),
});
export type UserCreateValues = z.input<typeof userCreateSchema>;

/**
 * Tahrirlash: parol faqat `resetPassword` yoqilganda tekshiriladi va yuboriladi.
 * Bo'sh `phoneNumber`/`profileImage` — qiymatni tozalash (null) ma'nosida.
 */
export const userUpdateSchema = z
  .object({
    ...userBase,
    resetPassword: z.boolean(),
    password: z.string(),
  })
  .superRefine((v, ctx) => {
    if (!v.resetPassword) return;
    const res = password.safeParse(v.password);
    if (!res.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['password'],
        message: res.error.issues[0]?.message ?? "Parol noto'g'ri",
      });
    }
  });
export type UserUpdateValues = z.input<typeof userUpdateSchema>;
export type UserUpdateOutput = z.output<typeof userUpdateSchema>;

/* ------------------------------------------------------------------ */
/* Rol — CreateRoleDto / UpdateRoleDto                                  */
/* ------------------------------------------------------------------ */

export const roleSchema = z.object({
  title: z.string().trim().min(1, 'Rol nomini kiriting').max(128, "Ko'pi bilan 128 ta belgi"),
  description: z.string().trim().max(1000, "Ko'pi bilan 1000 ta belgi"),
});
export type RoleFormValues = z.input<typeof roleSchema>;

/* ------------------------------------------------------------------ */
/* Ruxsat — CreatePermissionDto / UpdatePermissionDto                   */
/* ------------------------------------------------------------------ */

const slug = (label: string) =>
  z
    .string()
    .trim()
    .transform((v) => v.toLowerCase())
    .pipe(
      z
        .string()
        .min(1, `${label}ni kiriting`)
        .max(32, "Ko'pi bilan 32 ta belgi")
        .regex(/^[a-z0-9_-]+$/, "Faqat kichik lotin harflari, raqamlar, '_' va '-'"),
    );

export const permissionSchema = z.object({
  resource: slug('Resurs'),
  action: slug('Amal'),
  description: z.string().trim().max(1000, "Ko'pi bilan 1000 ta belgi"),
});
export type PermissionFormValues = z.input<typeof permissionSchema>;
