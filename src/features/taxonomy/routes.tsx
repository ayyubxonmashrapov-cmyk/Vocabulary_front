import type { RouteObject } from 'react-router-dom';
import { page, withPermission } from '@/app/route-helpers';
import { manage } from '@/features/auth/permissions';

/** taxonomy feature marshrutlari — boshqaruv sahifalari, tegishli create/update/delete ruxsati bilan. */
export const taxonomyRoutes: RouteObject[] = [
  withPermission(manage('languages'), [
    { path: 'admin/languages', lazy: page(() => import('./pages/LanguagesPage')) },
  ]),
  withPermission(
    [...manage('parts-of-speech'), ...manage('pos-property-categories')],
    [{ path: 'admin/parts-of-speech', lazy: page(() => import('./pages/PartsOfSpeechPage')) }],
  ),
  withPermission(manage('property-categories'), [
    {
      path: 'admin/property-categories',
      lazy: page(() => import('./pages/PropertyCategoriesPage')),
    },
  ]),
  withPermission(manage('properties'), [
    { path: 'admin/properties', lazy: page(() => import('./pages/PropertiesPage')) },
  ]),
  withPermission(manage('pronunciation-categories'), [
    {
      path: 'admin/pronunciation-categories',
      lazy: page(() => import('./pages/PronunciationCategoriesPage')),
    },
  ]),
];
