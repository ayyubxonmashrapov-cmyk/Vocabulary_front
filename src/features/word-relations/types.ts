/**
 * word-relations javob/so'rov turlari (qo'lda yozilgan; contract § Agent R).
 * Yakuniy integratsiyada schema.d.ts dan generatsiya qilinganlari bilan almashtirilishi mumkin.
 */
import type { CefrLevel, ID } from '@/api/types';

export type WordRelationType = 'synonym' | 'antonym' | 'related' | 'idiom' | 'phrasal_verb';

/** 'out' — shu so'zdan chiquvchi; 'in' — faqat idiom/phrasal_verb uchun (asosiy so'z) */
export type RelationDirection = 'out' | 'in';

export interface WordBrief {
  id: ID;
  value: string;
  dictionaryId: ID;
  partOfSpeech: { id: ID; title: string };
  firstMeaning: {
    id: ID;
    shortValue: string | null;
    value: string;
    cefrLevel: CefrLevel | null;
  } | null;
}

export interface RelationItem {
  id: ID;
  type: WordRelationType;
  direction: RelationDirection;
  /** Shu bog'lanish egasining (wordId) ma'nosi */
  meaningId: ID | null;
  note: string | null;
  position: number;
  word: WordBrief;
}

export interface RelationGroup {
  type: WordRelationType;
  direction: RelationDirection;
  items: RelationItem[];
}

/** GET /word-relations?wordId= */
export interface WordRelationsResponse {
  wordId: ID;
  groups: RelationGroup[];
}

/** Bazadagi qator (POST/PATCH javobi) */
export interface WordRelation {
  id: ID;
  wordId: ID;
  relatedWordId: ID;
  type: WordRelationType;
  meaningId: ID | null;
  note: string | null;
  position: number;
  createdById: ID | null;
  createdAt: string;
}

export interface CreateWordRelationDto {
  wordId: ID;
  relatedWordId: ID;
  type: WordRelationType;
  meaningId?: ID | null;
  note?: string | null;
  position?: number;
  /** synonym/antonym/related uchun default true; idiom/phrasal_verb uchun e'tiborga olinmaydi */
  symmetric?: boolean;
}

export interface UpdateWordRelationDto {
  note?: string | null;
  position?: number;
  meaningId?: ID | null;
}
