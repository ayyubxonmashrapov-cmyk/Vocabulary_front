import { useQueries, useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { permissionHooks, roleHooks } from '@/api/resources';
import type { ID, Permission, RoleDetail } from '@/api/types';
import { useAuth } from '@/features/auth';

/**
 * Barcha ruxsatlar (sahifalab yuklanadi, limit ≤ 100).
 * Kalit `['permissions', 'all']` — permissions mutatsiyalari uni ham yangilaydi.
 */
export function useAllPermissions() {
  return useQuery({
    queryKey: [...permissionHooks.keys.all, 'all'],
    queryFn: async () => {
      const items: Permission[] = [];
      for (let page = 1; ; page++) {
        const res = await permissionHooks.api.list({ page, limit: 100 });
        items.push(...res.items);
        if (page >= res.meta.totalPages) break;
      }
      return items;
    },
    staleTime: 60_000,
  });
}

/** Dropdown'lar uchun barcha rollar (odatda 100 tadan kam). */
export function useAllRoles() {
  return roleHooks.useList({ limit: 100 }, { staleTime: 60_000 });
}

/**
 * Bir nechta rolning to'liq ma'lumoti (ruxsatlari va foydalanuvchilar soni).
 * Kesh `roleHooks.useOne` bilan umumiy (`['roles','detail',id]`).
 */
export function useRoleDetails(ids: readonly ID[], enabled = true) {
  const results = useQueries({
    queries: ids.map((id) => ({
      queryKey: roleHooks.keys.detail(id),
      queryFn: () => roleHooks.api.get(id),
      staleTime: 30_000,
      enabled,
    })),
  });
  const byId = new Map<ID, RoleDetail>();
  results.forEach((r, i) => {
    if (r.data) byId.set(ids[i], r.data);
  });
  return {
    byId,
    isLoading: results.some((r) => r.isLoading),
    isError: results.some((r) => r.isError),
  };
}

/**
 * "O'zingda yo'q narsani bera olmaysiz" qoidasi (backend bilan bir xil):
 * superadmin hamma narsani bera oladi, boshqalar faqat o'zidagi ruxsatlarni.
 */
export function useCanGrant() {
  const { permissions, isSuperadmin } = useAuth();
  return useMemo(
    () => (key: string) => isSuperadmin || permissions.has(key),
    [permissions, isSuperadmin],
  );
}
