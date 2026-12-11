import type { RouteObject } from 'react-router-dom';
import { page } from '@/app/route-helpers';

/** discovery feature (Agent D): tarix, kun so'zi arxivi. */
export const discoveryRoutes: RouteObject[] = [
  { path: 'history', lazy: page(() => import('./pages/HistoryPage')) },
  { path: 'word-of-the-day', lazy: page(() => import('./pages/WordOfTheDayPage')) },
];
