import type { RouteObject } from 'react-router-dom';
import { page, withPermission } from '@/app/route-helpers';
import { manage } from '@/features/auth/permissions';

/**
 * admin-users feature marshrutlari.
 * GET /roles va /permissions istalgan foydalanuvchiga ochiq, lekin boshqaruv sahifalari
 * faqat tegishli ruxsati borlarga ko'rinadi.
 */
export const adminUsersRoutes: RouteObject[] = [
  withPermission('users:read', [
    { path: 'admin/users', lazy: page(() => import('./pages/UsersPage')) },
    { path: 'admin/users/:id', lazy: page(() => import('./pages/UserDetailPage')) },
  ]),
  withPermission(
    [...manage('roles'), ...manage('role-permissions')],
    [
      { path: 'admin/roles', lazy: page(() => import('./pages/RolesPage')) },
      { path: 'admin/roles/:id', lazy: page(() => import('./pages/RoleDetailPage')) },
    ],
  ),
  withPermission(manage('permissions'), [
    { path: 'admin/permissions', lazy: page(() => import('./pages/PermissionsPage')) },
  ]),
];
