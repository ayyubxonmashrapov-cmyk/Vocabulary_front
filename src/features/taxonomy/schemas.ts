import { z } from 'zod';
import { maxMsg, optionalText, requiredId } from '@/lib/zod-helpers';

/** Backend CreateLanguageDto/UpdateLanguageDto bilan mos. */
export const languageSchema = z.object({
  title: z.string().trim().min(1, 'Nomini kiriting').max(64, "Ko'pi bilan 64 ta belgi"),
  nativeTitle: z
    .string()
    .trim()
    .min(1, "O'z tilidagi nomini kiriting")
    .max(64, "Ko'pi bilan 64 ta belgi"),
  shortCode: z
    .string()
    .trim()
    .min(1, 'Qisqa kodni kiriting')
    .max(8, "Ko'pi bilan 8 ta belgi")
    .transform((v) => v.toLowerCase()),
  isRtl: z.boolean(),
});
export type LanguageFormValues = z.input<typeof languageSchema>;

/* ------------------------------------------------------------------ */
/* So'z turkumi — CreatePartOfSpeechDto                                */
/* ------------------------------------------------------------------ */

export const partOfSpeechSchema = z.object({
  languageId: requiredId('Tilni tanlang'),
  title: z.string().trim().min(1, 'Nomini kiriting').max(64, maxMsg(64)),
  shortTitle: optionalText(16),
  description: optionalText(5000),
});
export type PartOfSpeechFormValues = z.input<typeof partOfSpeechSchema>;

/* ------------------------------------------------------------------ */
/* Xususiyat kategoriyasi — CreatePropertyCategoryDto                  */
/* ------------------------------------------------------------------ */

export const propertyCategorySchema = z.object({
  languageId: requiredId('Tilni tanlang'),
  title: z.string().trim().min(1, 'Nomini kiriting').max(64, maxMsg(64)),
  isMutuallyExclusive: z.boolean(),
  description: optionalText(5000),
});
export type PropertyCategoryFormValues = z.input<typeof propertyCategorySchema>;

/* ------------------------------------------------------------------ */
/* Xususiyat — CreatePropertyDto                                       */
/* ------------------------------------------------------------------ */

export const propertySchema = z.object({
  categoryId: requiredId('Kategoriyani tanlang'),
  value: z.string().trim().min(1, 'Qiymatini kiriting').max(64, maxMsg(64)),
  description: optionalText(5000),
});
export type PropertyFormValues = z.input<typeof propertySchema>;

/* ------------------------------------------------------------------ */
/* Talaffuz kategoriyasi — CreatePronunciationCategoryDto              */
/* ------------------------------------------------------------------ */

export const pronunciationCategorySchema = z.object({
  languageId: requiredId('Tilni tanlang'),
  title: z.string().trim().min(1, 'Nomini kiriting').max(128, maxMsg(128)),
  description: optionalText(5000),
});
export type PronunciationCategoryFormValues = z.input<typeof pronunciationCategorySchema>;
