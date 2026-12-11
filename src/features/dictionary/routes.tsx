import type { RouteObject } from 'react-router-dom';
import { page } from '@/app/route-helpers';

/** dictionary feature marshrutlari. Bosh sahifa `/?q=` (global qidiruv) parametrini o'qiydi. */
export const dictionaryRoutes: RouteObject[] = [
  { index: true, lazy: page(() => import('./pages/HomePage')) },
  { path: 'dictionaries', lazy: page(() => import('./pages/DictionariesPage')) },
  { path: 'dictionaries/:id', lazy: page(() => import('./pages/DictionaryDetailPage')) },
  { path: 'words/:id', lazy: page(() => import('./pages/WordDetailPage')) },
];
