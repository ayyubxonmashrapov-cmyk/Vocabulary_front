import { z } from 'zod';
import { maxMsg, optionalText } from '@/lib/zod-helpers';

/** Backend CreateWordListDto: title 1..128, description ≤512 | null, isPublic? */
export const wordListSchema = z.object({
  title: z.string().trim().min(1, "Ro'yxat nomini kiriting").max(128, maxMsg(128)),
  description: optionalText(512),
  isPublic: z.boolean(),
});

export type WordListFormValues = z.input<typeof wordListSchema>;
