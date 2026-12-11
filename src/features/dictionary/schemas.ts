import { z } from 'zod';
import { CEFR_LEVELS, type CefrLevel } from '@/api/types';
import { maxMsg as max, optionalText, requiredId } from '@/lib/zod-helpers';

/* ---------- Lug'at (CreateDictionaryDto / UpdateDictionaryDto) ---------- */

export const dictionarySchema = z.object({
  title: z.string().trim().min(1, "Lug'at nomini kiriting").max(128, max(128)),
  description: optionalText(1000),
  sourceLanguageId: requiredId('Manba tilni tanlang'),
  targetLanguageId: requiredId('Tarjima tilini tanlang'),
  isActive: z.boolean(),
});
export type DictionaryFormValues = z.input<typeof dictionarySchema>;

/* ---------- So'z (CreateWordDto / UpdateWordDto) ---------- */

export const wordSchema = z.object({
  value: z.string().trim().min(1, "So'zni kiriting").max(128, max(128)),
  partOfSpeechId: requiredId("So'z turkumini tanlang"),
});
export type WordFormValues = z.input<typeof wordSchema>;

/* ---------- Ma'no (CreateMeaningDto / UpdateMeaningDto) ---------- */

export const meaningSchema = z.object({
  shortValue: optionalText(128),
  value: z.string().trim().min(1, "Ma'noni kiriting").max(2000, max(2000)),
  notes: optionalText(5000),
  cefrLevel: z
    .union([z.enum(CEFR_LEVELS as [CefrLevel, ...CefrLevel[]]), z.literal('')])
    .transform((v) => (v === '' ? null : v)),
});
export type MeaningFormValues = z.input<typeof meaningSchema>;
export type MeaningFormOutput = z.output<typeof meaningSchema>;

/* ---------- Misol (CreateExampleDto / UpdateExampleDto) ---------- */

export const exampleSchema = z.object({
  value: z.string().trim().min(1, 'Misol matnini kiriting').max(5000, max(5000)),
  usage: z.string().trim().min(1, 'Tarjima yoki izohni kiriting').max(2000, max(2000)),
});
export type ExampleFormValues = z.input<typeof exampleSchema>;

/* ---------- Talaffuz (CreatePronunciationDto / UpdatePronunciationDto) ---------- */

export const pronunciationSchema = z.object({
  categoryId: requiredId('Kategoriyani tanlang'),
  value: z.string().trim().min(1, 'Talaffuzni kiriting').max(128, max(128)),
  audio: optionalText(256),
});
export type PronunciationFormValues = z.input<typeof pronunciationSchema>;
