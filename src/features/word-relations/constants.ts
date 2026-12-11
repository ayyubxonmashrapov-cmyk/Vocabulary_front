import type { RelationDirection, WordRelationType } from './types';

export const RELATION_TYPES: readonly WordRelationType[] = [
  'synonym',
  'antonym',
  'related',
  'idiom',
  'phrasal_verb',
];

/** Guruh sarlavhalari (ko'plik) */
export const RELATION_GROUP_LABELS: Record<WordRelationType, string> = {
  synonym: 'Sinonimlar',
  antonym: 'Antonimlar',
  related: "Bog'liq so'zlar",
  idiom: 'Iboralar',
  phrasal_verb: "Frazali fe'llar",
};

/** Kiruvchi (direction: 'in') guruh sarlavhasi */
export const INCOMING_LABEL = "Asosiy so'z";

/** Tur tanlash uchun (birlik) */
export const RELATION_TYPE_LABELS: Record<WordRelationType, string> = {
  synonym: 'Sinonim',
  antonym: 'Antonim',
  related: "Bog'liq so'z",
  idiom: 'Ibora',
  phrasal_verb: "Frazali fe'l",
};

export const SYMMETRIC_TYPES: readonly WordRelationType[] = ['synonym', 'antonym', 'related'];

export const isSymmetricType = (type: WordRelationType) => SYMMETRIC_TYPES.includes(type);

export const groupLabel = (type: WordRelationType, direction: RelationDirection) =>
  direction === 'in' ? INCOMING_LABEL : RELATION_GROUP_LABELS[type];

/** Backend DTO cheklovlari */
export const NOTE_MAX = 256;
export const PICKER_LIMIT = 10;

/** Guruh sarlavhasi oldidagi rangli nuqta (faqat dizayn tokenlari) */
export const RELATION_DOT_CLASS: Record<WordRelationType, string> = {
  synonym: 'bg-success',
  antonym: 'bg-destructive',
  related: 'bg-primary',
  idiom: 'bg-warning',
  phrasal_verb: 'bg-accent',
};
