import type { RouteObject } from 'react-router-dom';
import { page } from '@/app/route-helpers';

/** account feature marshrutlari (AppLayout ichida, tizimga kirish talab qilinadi). */
export const accountRoutes: RouteObject[] = [
  { path: 'profile', lazy: page(() => import('./pages/ProfilePage')) },
  { path: 'profile/security', lazy: page(() => import('./pages/SecurityPage')) },
  { path: 'profile/sessions', lazy: page(() => import('./pages/SessionsPage')) },
];
