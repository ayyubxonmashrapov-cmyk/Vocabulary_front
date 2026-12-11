import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { toast } from 'sonner';
import { getErrorMessage } from '@/api/client';
import type { Session, UpdateMeDto, User } from '@/api/types';
import { AUTH_SESSIONS_KEY, authApi, useAuth } from '@/features/auth';
import { ACCOUNT_ME_KEY, accountApi } from './api';

/** GET /users/me */
export function useAccountMe() {
  return useQuery({ queryKey: ACCOUNT_ME_KEY, queryFn: accountApi.me });
}

/** Profil/avatar o'zgargach: /users/me keshini yangilash, users ro'yxatlarini eskirtirish, header'dagi /auth/me ni qayta yuklash. */
function useSyncUser() {
  const qc = useQueryClient();
  const { refetchMe } = useAuth();
  return useCallback(
    (user: User) => {
      qc.setQueryData(ACCOUNT_ME_KEY, user);
      void qc.invalidateQueries({
        queryKey: ['users'],
        predicate: (q) => q.queryKey[1] !== 'me',
      });
      void refetchMe();
    },
    [qc, refetchMe],
  );
}

/** PATCH /users/me — xatoni o'zi toast qilmaydi (formada ko'rsatiladi). */
export function useUpdateMe() {
  const sync = useSyncUser();
  return useMutation({
    mutationFn: (dto: UpdateMeDto) => accountApi.updateMe(dto),
    onSuccess: (user) => {
      sync(user);
      toast.success('Profil yangilandi');
    },
  });
}

/** POST /users/me/avatar — xatoni o'zi toast qilmaydi (yuklovchida ko'rsatiladi). */
export function useUploadAvatar() {
  const sync = useSyncUser();
  return useMutation({
    mutationFn: ({ file, onProgress }: { file: File; onProgress?: (p: number) => void }) =>
      accountApi.uploadAvatar(file, onProgress),
    onSuccess: (user) => {
      sync(user);
      toast.success('Profil rasmi yangilandi');
    },
  });
}

/** DELETE /users/me/avatar */
export function useRemoveAvatar() {
  const sync = useSyncUser();
  return useMutation({
    mutationFn: accountApi.removeAvatar,
    onSuccess: (user) => {
      sync(user);
      toast.success("Profil rasmi o'chirildi");
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
}

/* ------------------------------------------------------------------ */
/* Sessiyalar                                                          */
/* ------------------------------------------------------------------ */

export function useSessions() {
  return useQuery({ queryKey: AUTH_SESSIONS_KEY, queryFn: authApi.sessions });
}

/**
 * PATCH /users/me/password — xatoni o'zi toast qilmaydi (formada ko'rsatiladi).
 * Backend joriy sessiyani aniqlay olmasa, barcha sessiyalarni (jumladan joriysini) yakunlaydi —
 * u holda /login ga o'tamiz.
 */
export function useChangePassword() {
  const qc = useQueryClient();
  const { clearSession } = useAuth();
  return useMutation({
    mutationFn: accountApi.changePassword,
    onSuccess: (res) => {
      toast.success(res.message || "Parol muvaffaqiyatli o'zgartirildi");
      if (/qaytadan tizimga kiring/i.test(res.message ?? '')) {
        clearSession();
        return;
      }
      void qc.invalidateQueries({ queryKey: AUTH_SESSIONS_KEY });
    },
  });
}

/** DELETE /auth/sessions/:id — joriy sessiya bo'lsa tizimdan chiqilgan deb hisoblanadi. */
export function useRevokeSession() {
  const qc = useQueryClient();
  const { clearSession } = useAuth();
  return useMutation({
    mutationFn: (session: Session) => authApi.revokeSession(session.id),
    onSuccess: (_res, session) => {
      if (session.current) {
        toast.success('Joriy qurilmadan chiqdingiz');
        clearSession();
        return;
      }
      qc.setQueryData<Session[]>(AUTH_SESSIONS_KEY, (old) =>
        old?.filter((s) => s.id !== session.id),
      );
      void qc.invalidateQueries({ queryKey: AUTH_SESSIONS_KEY });
      toast.success('Sessiya yakunlandi');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
}
