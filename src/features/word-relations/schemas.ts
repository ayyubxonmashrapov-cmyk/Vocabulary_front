import { z } from 'zod';
import { optionalText, requiredId } from '@/lib/zod-helpers';
import { NOTE_MAX, RELATION_TYPES } from './constants';
import type { WordRelationType } from './types';

/** "Aloqa qo'shish" formasi (CreateWordRelationDto, wordId tashqaridan qo'shiladi) */
export const linkWordSchema = z.object({
  relatedWordId: requiredId("Bog'lanadigan so'zni tanlang"),
  type: z.enum(RELATION_TYPES as [WordRelationType, ...WordRelationType[]], {
    errorMap: () => ({ message: 'Aloqa turini tanlang' }),
  }),
  /** '' → null (barcha ma'nolar uchun) */
  meaningId: z
    .union([z.number().int().positive(), z.literal(''), z.undefined()])
    .transform((v) => (typeof v === 'number' ? v : null)),
  note: optionalText(NOTE_MAX),
  symmetric: z.boolean(),
});
export type LinkWordFormValues = z.input<typeof linkWordSchema>;
export type LinkWordFormOutput = z.output<typeof linkWordSchema>;
