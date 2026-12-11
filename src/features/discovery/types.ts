/**
 * discovery (Agent D) javob turlari — backend `src/module/discovery` select'laridan qo'lda yozilgan
 * (integratsiya bosqichida generatsiya qilingan turlar bilan almashtirilishi mumkin).
 */
import type { CefrLevel } from '@/api/types';

export interface PosBrief {
  id: number;
  title: string;
}

export interface MeaningBrief {
  id: number;
  shortValue: string | null;
  value: string;
  cefrLevel: CefrLevel | null;
}

export interface PronBrief {
  value: string;
  audio: string | null;
  category: { title: string };
}

/** GET /search/suggest, /me/history/views elementidagi so'z */
export interface WordBrief {
  id: number;
  value: string;
  dictionaryId: number;
  partOfSpeech: PosBrief;
  firstMeaning: MeaningBrief | null;
}

export interface WotdWord extends WordBrief {
  dictionary: { id: number; title: string; sourceLanguageCode: string };
  /** ≤ 2 ta */
  pronunciations: PronBrief[];
  /** firstMeaning ning birinchi misoli */
  example: { value: string; usage: string } | null;
}

/** GET /word-of-the-day, PUT /word-of-the-day/:date */
export interface WordOfTheDay {
  /** 'YYYY-MM-DD' (Asia/Tashkent) */
  date: string;
  isManual: boolean;
  word: WotdWord | null;
}

/** GET /word-of-the-day/history elementi */
export interface WordOfTheDayEntry extends WordOfTheDay {
  word: WotdWord;
}

/** GET /me/history/views elementi */
export interface WordViewItem {
  wordId: number;
  viewCount: number;
  lastViewedAt: string;
  word: WordBrief;
}

/** GET/POST /me/history/searches */
export interface SearchHistoryItem {
  id: number;
  query: string;
  dictionaryId: number | null;
  resultCount: number | null;
  createdAt: string;
}

export interface RecordSearchDto {
  query: string;
  dictionaryId?: number;
  resultCount?: number;
}

/** `prefix` — so'z boshi mos; `meaning` — ma'no (shortValue) boshi mos; `fuzzy` — o'xshash yozilish */
export type SuggestMatch = 'prefix' | 'meaning' | 'fuzzy';

export interface SuggestItem extends WordBrief {
  match: SuggestMatch;
}

export interface DidYouMeanItem extends WordBrief {
  /** pg_trgm similarity, 0..1 */
  score: number;
}

/** GET /search/meanings elementi */
export interface MeaningHit {
  meaning: MeaningBrief;
  word: { id: number; value: string; dictionaryId: number; partOfSpeech: PosBrief };
}

export interface SearchMeaningsQuery {
  q: string;
  dictionaryId?: number;
  partOfSpeechId?: number;
  cefr?: CefrLevel[];
  page?: number;
  limit?: number;
}

/** GET /words (+ cefr) */
export interface WordSearchQuery {
  search: string;
  dictionaryId?: number;
  partOfSpeechId?: number;
  cefr?: CefrLevel[];
  page?: number;
  limit?: number;
}
