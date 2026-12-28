import type { ID, WordDetail } from '@/api/types';
import type { RelationGroup } from '@/features/word-relations/types';

/** GET /dictionaries/:id/export elementi: so'z sahifasi uchun to'liq daraxt + aloqalar */
export interface ExportWord extends Omit<WordDetail, 'dictionary'> {
  relations: RelationGroup[];
}

/** GET /dictionaries/:id/export. So'zlar GET /words tartibida (baza saralashi). */
export interface DictionaryExport {
  version: string;
  dictionary: { id: ID; title: string };
  words: ExportWord[];
}

/** Qurilmada saqlangan nusxa haqida ma'lumot (so'zlarning o'zi alohida saqlanadi) */
export interface SavedDictionary {
  id: ID;
  title: string;
  version: string;
  wordCount: number;
  /** Shu brauzerda mazmun tahrirlangan: yangilanmaguncha qidiruv serverdan */
  stale: boolean;
}
