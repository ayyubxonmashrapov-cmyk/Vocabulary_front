import type { RouteObject } from 'react-router-dom';
import { page } from '@/app/route-helpers';

/** /login va /signup — AuthLayout ichida, faqat mehmonlar uchun (router.tsx'da o'ralgan). */
export const authRoutes: RouteObject[] = [
  { path: 'login', lazy: page(() => import('./pages/LoginPage')) },
  { path: 'signup', lazy: page(() => import('./pages/SignupPage')) },
];
