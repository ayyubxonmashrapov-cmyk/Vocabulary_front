/** Formalar uchun umumiy zod bo'laklari (feature `schemas.ts` fayllarida ishlatiladi). */
import { z } from 'zod';

/** `Ko'pi bilan 64 ta belgi` */
export const maxMsg = (n: number) => `Ko'pi bilan ${n} ta belgi`;

/**
 * Ixtiyoriy matn (nullable ustun): trim + max, bo'sh satr `null` ga aylanadi —
 * yaratishda "qiymat yo'q", yangilashda "ustunni tozalash" ma'nosida.
 */
export const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, maxMsg(max))
    .transform((v) => (v === '' ? null : v));

/** `<Select>` dan keladigan majburiy raqamli id (`setValueAs` bilan; bo'sh bo'lsa `undefined`). */
export const requiredId = (message: string) =>
  z.number({ required_error: message, invalid_type_error: message }).int().positive(message);
