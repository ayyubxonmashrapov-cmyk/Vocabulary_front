/**
 * study (Agent S) javob/so'rov turlari — qo'lda yozilgan
 * (../Vocabulary/src/module/study/*.service.ts asosida; integratsiyada generatsiya qilinganlari bilan almashtirilishi mumkin).
 */
import type { CefrLevel } from '@/api/types';

export type ReviewGrade = 'again' | 'hard' | 'good' | 'easy';
export const REVIEW_GRADES: ReviewGrade[] = ['again', 'hard', 'good', 'easy'];

export type CardState = 'new' | 'learning' | 'mature';

export interface ActivitySummary {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  activeToday: boolean;
  todayXp: number;
  totalXp: number;
  dailyGoalXp: number;
  today: string;
}

export interface CardsSummary {
  new: number;
  learning: number;
  mature: number;
  dueToday: number;
  total: number;
}

export interface PosBrief {
  id: number;
  title: string;
}

export interface PronBrief {
  value: string;
  audio: string | null;
  category: { title: string };
}

export interface ReviewCard {
  id: number;
  userId: number;
  meaningId: number;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  lapses: number;
  dueAt: string;
  lastReviewedAt: string | null;
  createdAt: string;
  state: CardState;
}

export interface QueueCard {
  id: number;
  state: CardState;
  intervalDays: number;
  dueAt: string;
  /** Har bir baho uchun keyingi interval (server SM-2 bilan hisoblaydi) */
  preview: Record<ReviewGrade, { intervalDays: number; dueAt: string }>;
  meaning: {
    id: number;
    shortValue: string | null;
    value: string;
    cefrLevel: CefrLevel | null;
    examples: { value: string; usage: string }[];
  };
  word: {
    id: number;
    value: string;
    partOfSpeech: PosBrief;
    pronunciations: PronBrief[];
    sourceLanguageCode: string;
  };
}

export interface StudyQueue {
  dueCount: number;
  /** Bugun boshlash mumkin bo'lgan yangi kartalar (kunlik limit hisobga olingan) */
  newCount: number;
  /** Jami yangi (hali ko'rilmagan) kartalar */
  newTotal: number;
  cards: QueueCard[];
}

export interface ReviewResult {
  card: ReviewCard;
  activity: ActivitySummary;
}

/* ---------------------------- Quiz ---------------------------- */

export type QuizMode = 'word_to_meaning' | 'meaning_to_word' | 'typing' | 'mixed';
export type QuizSource = 'saved' | 'list' | 'srs' | 'dictionary';
export type QuestionType = Exclude<QuizMode, 'mixed'>;

export interface StartQuizDto {
  mode: QuizMode;
  source: QuizSource;
  sourceId?: number;
  dictionaryId?: number;
  cefr?: CefrLevel[];
  count: number;
}

export interface QuizQuestion {
  index: number;
  type: QuestionType;
  prompt: string;
  hint?: { partOfSpeech?: string; cefrLevel?: string };
  options?: { id: number; text: string }[];
}

export interface QuizStart {
  attemptId: number;
  mode: QuizMode;
  total: number;
  questions: QuizQuestion[];
}

export interface QuizAnswerDto {
  index: number;
  optionId?: number;
  text?: string;
}

export interface QuizQuestionResult {
  index: number;
  type: QuestionType;
  prompt: string;
  correct: boolean;
  given: string | null;
  optionId: number | null;
  correctOptionId: number | null;
  expected: { wordId: number; word: string; meaningId: number; meaning: string };
}

export interface QuizSubmitResult {
  attemptId: number;
  total: number;
  correct: number;
  xpEarned: number;
  results: QuizQuestionResult[];
  activity: ActivitySummary;
}

export interface QuizAttemptItem {
  id: number;
  mode: QuizMode;
  source: QuizSource;
  sourceId: number | null;
  total: number;
  correct: number;
  xpEarned: number;
  durationMs: number | null;
  createdAt: string;
  completedAt: string;
}

/* -------------------------- Progress -------------------------- */

export interface HeatmapDay {
  date: string;
  xp: number;
  reviews: number;
  quizzes: number;
}

export interface Progress {
  streak: ActivitySummary;
  heatmap: HeatmapDay[];
  cards: CardsSummary;
  savedCount: number;
  quiz: { attempts: number; avgScore: number };
}

/** GET /word-lists (Agent L) — faqat tanlash uchun kerakli maydonlar */
export interface WordListBrief {
  id: number;
  title: string;
  isDefault: boolean;
  itemCount?: number;
}
