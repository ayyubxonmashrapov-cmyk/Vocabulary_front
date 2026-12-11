import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useRef, useState } from 'react';
import { toast } from 'sonner';
import { getErrorMessage } from '@/api/client';
import { rolePermissionHooks, roleHooks } from '@/api/resources';
import type { ID, Permission, RoleDetail } from '@/api/types';
import { AUTH_ME_KEY } from '@/features/auth';

function withIds(prev: ReadonlySet<ID>, ids: ID[], on: boolean): ReadonlySet<ID> {
  const next = new Set(prev);
  ids.forEach((id) => (on ? next.add(id) : next.delete(id)));
  return next;
}

/**
 * Rol ruxsatlarini optimistik tarzda yoqish/o'chirish.
 * - Keshdagi `RoleDetail` darhol yangilanadi;
 * - xato bo'lsa faqat muvaffaqiyatsiz bo'lgan ruxsat(lar) qaytariladi (rollback) va toast chiqadi;
 * - barcha so'rovlar tugagach rol va /auth/me qayta yuklanadi.
 */
export function useRolePermissionToggle(roleId: ID) {
  const qc = useQueryClient();
  const inFlight = useRef(0);
  const [pending, setPending] = useState<ReadonlySet<ID>>(() => new Set());

  const toggle = useCallback(
    async (perms: Permission[], attach: boolean) => {
      if (!perms.length) return;
      const detailKey = roleHooks.keys.detail(roleId);
      const ids = perms.map((p) => p.id);

      const patchCache = (list: Permission[], on: boolean) =>
        qc.setQueryData<RoleDetail>(detailKey, (old) => {
          if (!old) return old;
          const drop = new Set(list.map((p) => p.id));
          const rest = old.permissions.filter((rp) => !drop.has(rp.permission.id));
          return {
            ...old,
            permissions: on ? [...rest, ...list.map((permission) => ({ permission }))] : rest,
          };
        });

      inFlight.current += 1;
      await qc.cancelQueries({ queryKey: detailKey });
      patchCache(perms, attach);
      setPending((prev) => withIds(prev, ids, true));

      const results = await Promise.allSettled(
        perms.map((p) =>
          attach
            ? rolePermissionHooks.api.create({ roleId, permissionId: p.id })
            : rolePermissionHooks.api.remove(`${roleId}/${p.id}`),
        ),
      );

      const failed = perms.filter((_, i) => results[i].status === 'rejected');
      if (failed.length) {
        patchCache(failed, !attach);
        const firstError = results.find((r): r is PromiseRejectedResult => r.status === 'rejected');
        const msg = getErrorMessage(firstError?.reason);
        toast.error(perms.length > 1 ? `${failed.length} ta ruxsat o'zgarmadi: ${msg}` : msg);
      } else if (perms.length > 1) {
        toast.success(attach ? 'Ruxsatlar biriktirildi' : 'Ruxsatlar olib tashlandi');
      }

      setPending((prev) => withIds(prev, ids, false));
      inFlight.current -= 1;
      // Parallel so'rovlar bir-birining optimistik holatini bosib ketmasligi uchun
      // faqat oxirgisi tugagach serverdan qayta yuklaymiz.
      if (inFlight.current === 0) {
        void qc.invalidateQueries({ queryKey: detailKey });
        void qc.invalidateQueries({ queryKey: rolePermissionHooks.keys.all });
        void qc.invalidateQueries({ queryKey: AUTH_ME_KEY });
      }
    },
    [qc, roleId],
  );

  return { toggle, pending };
}
