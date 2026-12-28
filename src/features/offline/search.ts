/**
 * Yuklab olingan lug'atda qidiruv. Backend qidiruvining aynan nusxasi: natija va tartib serverdagi
 * bilan bir xil bo'lishi kerak. Backend o'zgarsa, shu fayl ham o'zgaradi:
 *  - GET /words            — Vocabulary/src/module/word/word.service.ts (findAll)
 *  - GET /search/*         — Vocabulary/src/module/discovery/search.service.ts
 */
import type { CefrLevel, ID, Paginated, WordListItem } from '@/api/types';
import type {
  DidYouMeanItem,
  MeaningHit,
  SearchMeaningsQuery,
  SuggestItem,
  SuggestMatch,
  WordBrief,
} from '@/features/discovery/types';
import { normalizeText } from '@/features/discovery/utils';
import type { DictionaryExport, ExportWord } from './types';

const SUGGEST_LIMIT = 8;
const DID_YOU_MEAN_LIMIT = 5;
const DEFAULT_PAGE_SIZE = 10;
/** Backend FUZZY_MIN_LENGTH */
const FUZZY_MIN_LENGTH = 3;
/** pg_trgm.similarity_threshold (Postgres standarti) */
const SIMILARITY_THRESHOLD = 0.3;

type ExportMeaning = ExportWord['meanings'][number];

interface IndexedMeaning {
  meaning: ExportMeaning;
  short: string;
  full: string;
}

interface IndexedWord {
  word: ExportWord;
  /** Lug'at ichidagi o'rni: baza saralashi */
  rank: number;
  lower: string;
  meanings: IndexedMeaning[];
}

/** Qidiruvga tayyorlangan lug'at */
export interface LocalDictionary {
  id: ID;
  title: string;
  words: IndexedWord[];
  byId: Map<ID, ExportWord>;
}

export function indexDictionary({ dictionary, words }: DictionaryExport): LocalDictionary {
  return {
    ...dictionary,
    words: words.map((word, rank) => ({
      word,
      rank,
      lower: word.value.toLowerCase(),
      meanings: word.meanings.map((meaning) => ({
        meaning,
        short: normalizeText(meaning.shortValue ?? ''),
        full: meaning.normalizedValue ?? normalizeText(meaning.value),
      })),
    })),
    byId: new Map(words.map((w) => [w.id, w])),
  };
}

const collator = new Intl.Collator('en');

/** `ORDER BY normalized_value, id`: bitta lug'atda baza tartibi, lug'atlar orasida unga yaqini */
function byValue(a: IndexedWord, b: IndexedWord): number {
  if (a.word.dictionaryId === b.word.dictionaryId) return a.rank - b.rank;
  return collator.compare(a.word.normalizedValue, b.word.normalizedValue) || a.word.id - b.word.id;
}

const byLength = (a: IndexedWord, b: IndexedWord) =>
  a.word.normalizedValue.length - b.word.normalizedValue.length;

const firstMeaning = (word: ExportWord): WordListItem['firstMeaning'] => {
  const m = word.meanings[0];
  return m ? { id: m.id, shortValue: m.shortValue, value: m.value, cefrLevel: m.cefrLevel } : null;
};

const toBrief = (word: ExportWord): WordBrief => ({
  id: word.id,
  value: word.value,
  dictionaryId: word.dictionaryId,
  partOfSpeech: word.partOfSpeech,
  firstMeaning: firstMeaning(word),
});

function paginate<T, R>(
  rows: T[],
  { page = 1, limit = DEFAULT_PAGE_SIZE }: { page?: number; limit?: number },
  map: (row: T) => R,
): Paginated<R> {
  return {
    items: rows.slice((page - 1) * limit, page * limit).map(map),
    meta: { total: rows.length, page, limit, totalPages: Math.ceil(rows.length / limit) },
  };
}

const hasLevel = (level: CefrLevel | null, cefr: CefrLevel[] | undefined) =>
  !cefr?.length || (level !== null && cefr.includes(level));

export interface LocalWordQuery {
  search?: string;
  partOfSpeechId?: number;
  cefr?: CefrLevel[];
  page?: number;
  limit?: number;
}

/** GET /words: aniq moslik, keyin boshlanishi mos, keyin ichida uchraydiganlar */
export function searchWords(
  dictionaries: LocalDictionary[],
  query: LocalWordQuery,
): Paginated<WordListItem> {
  const nq = normalizeText(query.search ?? '');
  const raw = (query.search ?? '').toLowerCase();
  const tier = ({ word }: IndexedWord) =>
    !nq || word.normalizedValue === nq ? 0 : word.normalizedValue.startsWith(nq) ? 1 : 2;
  const rows = dictionaries
    .flatMap((d) => d.words)
    .filter(
      ({ word, lower }) =>
        (!nq || word.normalizedValue.includes(nq) || lower.includes(raw)) &&
        (!query.partOfSpeechId || word.partOfSpeechId === query.partOfSpeechId) &&
        (!query.cefr?.length || word.meanings.some((m) => hasLevel(m.cefrLevel, query.cefr))),
    )
    .sort((a, b) => tier(a) - tier(b) || byValue(a, b));
  return paginate(rows, query, ({ word }) => ({
    id: word.id,
    dictionaryId: word.dictionaryId,
    partOfSpeechId: word.partOfSpeechId,
    value: word.value,
    normalizedValue: word.normalizedValue,
    partOfSpeech: word.partOfSpeech,
    firstMeaning: firstMeaning(word),
  }));
}

/** GET /search/meanings: aynan mos, keyin boshlanishi mos, keyin ichida */
export function searchMeanings(
  dictionaries: LocalDictionary[],
  query: SearchMeaningsQuery,
): Paginated<MeaningHit> {
  const nq = normalizeText(query.q);
  if (!nq) return paginate([], query, (hit: MeaningHit) => hit);
  const tier = ({ short, full }: IndexedMeaning) =>
    short === nq || full === nq ? 0 : short.startsWith(nq) || full.startsWith(nq) ? 1 : 2;
  const rows = dictionaries
    .flatMap((d) => d.words)
    .filter(({ word }) => !query.partOfSpeechId || word.partOfSpeechId === query.partOfSpeechId)
    .flatMap((w) =>
      w.meanings
        .filter(
          (m) =>
            (m.full.includes(nq) || m.short.includes(nq)) &&
            hasLevel(m.meaning.cefrLevel, query.cefr),
        )
        .map((m) => ({ w, m, tier: tier(m) })),
    )
    .sort(
      (a, b) =>
        a.tier - b.tier ||
        byLength(a.w, b.w) ||
        byValue(a.w, b.w) ||
        a.m.meaning.position - b.m.meaning.position ||
        a.m.meaning.id - b.m.meaning.id,
    );
  return paginate(rows, query, ({ w: { word }, m: { meaning } }) => ({
    meaning: {
      id: meaning.id,
      shortValue: meaning.shortValue,
      value: meaning.value,
      cefrLevel: meaning.cefrLevel,
    },
    word: {
      id: word.id,
      value: word.value,
      dictionaryId: word.dictionaryId,
      partOfSpeech: word.partOfSpeech,
    },
  }));
}

/** GET /search/suggest: so'z boshi, keyin qisqa ma'no boshi, keyin o'xshash yozilgan so'zlar */
export function suggestWords(dictionaries: LocalDictionary[], q: string): SuggestItem[] {
  const nq = normalizeText(q);
  if (!nq) return [];
  const words = dictionaries.flatMap((d) => d.words);
  const picked = new Map<IndexedWord, SuggestMatch>();
  const add = (rows: IndexedWord[], match: SuggestMatch) => {
    for (const row of rows.slice(0, SUGGEST_LIMIT - picked.size)) picked.set(row, match);
  };

  add(
    words
      .filter(({ word }) => word.normalizedValue.startsWith(nq))
      .sort((a, b) => byLength(a, b) || byValue(a, b)),
    'prefix',
  );
  if (picked.size < SUGGEST_LIMIT) {
    const shortest = (w: IndexedWord) =>
      Math.min(...w.meanings.filter((m) => m.short.startsWith(nq)).map((m) => m.short.length));
    add(
      words
        .filter((w) => !picked.has(w) && w.meanings.some((m) => m.short.startsWith(nq)))
        .sort((a, b) => shortest(a) - shortest(b) || byValue(a, b)),
      'meaning',
    );
  }
  if (picked.size < SUGGEST_LIMIT && nq.length >= FUZZY_MIN_LENGTH) {
    add(
      similarWords(words, nq)
        .map((s) => s.row)
        .filter((row) => !picked.has(row)),
      'fuzzy',
    );
  }
  return [...picked].map(([{ word }, match]) => ({ ...toBrief(word), match }));
}

/** GET /search/did-you-mean: o'xshash so'zlar, aynan mosi va bir xil yozilganlarining takrori yo'q */
export function didYouMean(dictionaries: LocalDictionary[], q: string): DidYouMeanItem[] {
  const nq = normalizeText(q);
  if (nq.length < 2) return [];
  const seen = new Set([nq]);
  const items: DidYouMeanItem[] = [];
  for (const { row, score } of similarWords(
    dictionaries.flatMap((d) => d.words),
    nq,
  )) {
    if (items.length === DID_YOU_MEAN_LIMIT) break;
    if (seen.has(row.word.normalizedValue)) continue;
    seen.add(row.word.normalizedValue);
    items.push({ ...toBrief(row.word), score: Math.round(score * 1000) / 1000 });
  }
  return items;
}

/* ------------------------------------------------------------------ */
/* pg_trgm                                                             */
/* ------------------------------------------------------------------ */

/** pg_trgm `show_trgm()`: har bir so'z oldiga ikkita, oxiriga bitta bo'shliq qo'yib uchliklarga bo'ladi */
function trigrams(text: string): Set<string> {
  const out = new Set<string>();
  for (const part of text.match(/[\p{L}\p{N}]+/gu) ?? []) {
    const padded = `  ${part} `;
    for (let i = 0; i + 3 <= padded.length; i++) out.add(padded.slice(i, i + 3));
  }
  return out;
}

/** pg_trgm `similarity()`: umumiy uchliklar / barcha uchliklar */
export function similarity(a: Set<string>, text: string): number {
  const b = trigrams(text);
  let shared = 0;
  for (const t of b) if (a.has(t)) shared++;
  const total = a.size + b.size - shared;
  return total === 0 ? 0 : shared / total;
}

function similarWords(words: IndexedWord[], nq: string) {
  const target = trigrams(nq);
  return words
    .map((row) => ({ row, score: similarity(target, row.word.normalizedValue) }))
    .filter(({ score }) => score >= SIMILARITY_THRESHOLD)
    .sort((a, b) => b.score - a.score || byLength(a.row, b.row) || a.row.word.id - b.row.word.id);
}
