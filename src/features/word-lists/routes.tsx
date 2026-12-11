import type { RouteObject } from 'react-router-dom';
import { page } from '@/app/route-helpers';

/** word-lists feature (Agent L). `/lists` — ro'yxatlar, `/lists/:id` — ro'yxat tafsiloti. */
export const wordListsRoutes: RouteObject[] = [
  { path: 'lists', lazy: page(() => import('./pages/ListsPage')) },
  { path: 'lists/:id', lazy: page(() => import('./pages/ListDetailPage')) },
];
