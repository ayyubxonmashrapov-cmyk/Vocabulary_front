import type { ComponentType } from 'react';
import { Outlet, type RouteObject } from 'react-router-dom';
import { RequireAuth, RequirePermission } from '@/features/auth/guards';
import type { PermissionInput, PermissionMode } from '@/features/auth/permissions';

/**
 * Sahifani lazy yuklash (code-splitting). Sahifa fayli `export default` komponent bo'lishi kerak.
 * @example { path: 'dictionaries', lazy: page(() => import('./pages/DictionariesPage')) }
 */
export function page(loader: () => Promise<{ default: ComponentType }>) {
  return async () => {
    const mod = await loader();
    return { Component: mod.default };
  };
}

/**
 * Hisob talab qiladigan marshrutlar (mehmonga kirish taklif qilinadi). O'ralmagan sahifalar hammaga ochiq.
 * @example withAuth([{ path: 'lists', lazy: page(...) }])
 */
export function withAuth(children: RouteObject[]): RouteObject {
  return {
    element: (
      <RequireAuth>
        <Outlet />
      </RequireAuth>
    ),
    children,
  };
}

/**
 * Bir guruh marshrutni ruxsat bilan o'rash (ruxsat bo'lmasa <Forbidden/>).
 * @example withPermission('users:read', [{ path: 'admin/users', lazy: page(...) }])
 */
export function withPermission(
  perm: PermissionInput,
  children: RouteObject[],
  mode?: PermissionMode,
): RouteObject {
  return {
    element: (
      <RequirePermission perm={perm} mode={mode}>
        <Outlet />
      </RequirePermission>
    ),
    children,
  };
}
