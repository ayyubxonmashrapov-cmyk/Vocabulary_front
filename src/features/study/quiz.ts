import type { CefrLevel } from '@/api/types';
import type { QuizMode, QuizSource, StartQuizDto } from './types';

export interface QuizSetupValues {
  mode: QuizMode;
  source: QuizSource;
  listId?: number;
  dictionaryId?: number;
  cefr: CefrLevel[];
  count: number;
}

export function toStartDto(v: QuizSetupValues): StartQuizDto {
  return {
    mode: v.mode,
    source: v.source,
    count: v.count,
    sourceId: v.source === 'list' ? v.listId : undefined,
    dictionaryId: v.source === 'dictionary' ? v.dictionaryId : undefined,
    cefr: v.source === 'dictionary' && v.cefr.length ? v.cefr : undefined,
  };
}
