import type { RouteObject } from 'react-router-dom';
import { page } from '@/app/route-helpers';

/** study feature (Agent S): flashcards, quiz, progress. */
export const studyRoutes: RouteObject[] = [
  { path: 'study', lazy: page(() => import('./pages/StudyPage')) },
  { path: 'study/review', lazy: page(() => import('./pages/ReviewPage')) },
  { path: 'study/quiz', lazy: page(() => import('./pages/QuizPage')) },
  { path: 'progress', lazy: page(() => import('./pages/ProgressPage')) },
];
