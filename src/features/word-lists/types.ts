/**
 * word-lists javob/so'rov turlari (qo'lda yozilgan; yakuniy integratsiyada schema.d.ts bilan almashtirilishi mumkin).
 * Backend: Vocabulary/src/module/word-list.
 */
import type { CefrLevel, ID, PageQuery } from '@/api/types';

/** WordList (+ itemCount) */
export interface WordList {
  id: ID;
  userId: ID;
  title: string;
  description: string | null;
  /** "Saqlanganlar" — har bir userda bittadan, o'chirib bo'lmaydi */
  isDefault: boolean;
  /** Havola orqali boshqalar ko'ra oladi (faqat o'qish) */
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
  itemCount: number;
}

/** GET /word-lists elementi: so'nggi qo'shilgan so'zlar namunasi bilan */
export interface WordListSummary extends WordList {
  previewWords: string[];
}

export interface CreateWordListDto {
  title: string;
  description?: string | null;
  isPublic?: boolean;
}
export type UpdateWordListDto = Partial<CreateWordListDto>;

export interface MeaningBrief {
  id: ID;
  shortValue: string | null;
  value: string;
  cefrLevel: CefrLevel | null;
}

export interface PronBrief {
  value: string;
  audio: string | null;
  category: { title: string };
}

/** GET /word-lists/:id/items elementi */
export interface WordListEntry {
  listId: ID;
  meaningId: ID;
  wordId: ID;
  note: string | null;
  addedAt: string;
  word: {
    id: ID;
    value: string;
    dictionaryId: ID;
    partOfSpeech: { id: ID; title: string };
    pronunciation: PronBrief | null;
  };
  meaning: MeaningBrief;
}

export type WordListItemsQuery = PageQuery;

export interface AddWordListItemDto {
  meaningId: ID;
  note?: string | null;
}

/** GET /saved/status elementi (faqat kamida bitta ro'yxatda bor ma'nolar qaytadi) */
export interface SavedStatus {
  meaningId: ID;
  /** "Saqlanganlar" (default ro'yxat) da bormi */
  inDefault: boolean;
  listIds: ID[];
}

/** POST /saved/toggle javobi */
export interface ToggleSavedResult {
  meaningId: ID;
  saved: boolean;
  listId: ID;
}
