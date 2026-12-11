import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { getErrorMessage, getErrorStatus } from '@/api/client';
import type { Me, SignInDto, SignUpDto } from '@/api/types';
import { AUTH_ME_KEY, authApi } from './api';
import { AuthContext, type AuthContextValue } from './auth-context';
import { signOutIntent } from './next';
import {
  checkPermission,
  SUPERADMIN_ROLE,
  type PermissionInput,
  type PermissionMode,
} from './permissions';

async function fetchMe(): Promise<Me | null> {
  try {
    return await authApi.me();
  } catch (err) {
    // 401 (refresh ham o'tmadi) — mehmon foydalanuvchi
    if (getErrorStatus(err) === 401) return null;
    throw err;
  }
}

/**
 * Joriy foydalanuvchini `['auth','me']` query'da saqlaydi va `useAuth()` ni ta'minlaydi.
 * Router ichida (root route elementida) joylashgan — shuning uchun `useNavigate` ishlaydi.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const navigate = useNavigate();

  const meQuery = useQuery({
    queryKey: AUTH_ME_KEY,
    queryFn: fetchMe,
    retry: false,
    staleTime: 5 * 60_000,
  });

  const user = meQuery.data ?? null;
  const permissions = useMemo(() => new Set(user?.permissions ?? []), [user]);
  const isSuperadmin = !!user?.roles.includes(SUPERADMIN_ROLE);

  const loadMe = useCallback(async () => {
    const me = await qc.fetchQuery({ queryKey: AUTH_ME_KEY, queryFn: fetchMe, staleTime: 0 });
    if (!me) throw new Error('Sessiyani ochib bo‘lmadi. Qayta urinib ko‘ring.');
    return me;
  }, [qc]);

  const signin = useCallback(
    async (dto: SignInDto) => {
      await authApi.signin(dto);
      signOutIntent.reset();
      qc.removeQueries({ predicate: (q) => q.queryKey[0] !== AUTH_ME_KEY[0] });
      return loadMe();
    },
    [qc, loadMe],
  );

  const signup = useCallback(
    async (dto: SignUpDto) => {
      await authApi.signup(dto);
      signOutIntent.reset();
      return loadMe();
    },
    [loadMe],
  );

  /** Lokal chiqish: API chaqirmaydi (cookie'lar serverda allaqachon tozalangan bo'lsa). */
  const clearSession = useCallback(() => {
    signOutIntent.mark();
    qc.clear();
    qc.setQueryData(AUTH_ME_KEY, null);
    navigate('/login', { replace: true });
  }, [qc, navigate]);

  const signout = useCallback(async () => {
    try {
      await authApi.signout();
    } catch {
      /* cookie baribir tozalanadi yoki muddati o'tgan — e'tiborsiz */
    }
    clearSession();
    toast.success('Tizimdan chiqdingiz');
  }, [clearSession]);

  const signoutAll = useCallback(async () => {
    try {
      await authApi.signoutAll();
      toast.success('Barcha qurilmalardagi sessiyalar yakunlandi');
    } catch (err) {
      toast.error(getErrorMessage(err));
      return;
    }
    clearSession();
  }, [clearSession]);

  const refetchMe = useCallback(async () => (await meQuery.refetch()).data ?? null, [meQuery]);

  const hasPermission = useCallback(
    (perm: PermissionInput | undefined, mode?: PermissionMode) =>
      checkPermission(permissions, isSuperadmin, perm, mode),
    [permissions, isSuperadmin],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      permissions,
      isLoading: meQuery.isPending,
      isAuthenticated: !!user,
      isSuperadmin,
      signin,
      signup,
      signout,
      signoutAll,
      clearSession,
      refetchMe,
      hasPermission,
    }),
    [
      user,
      permissions,
      meQuery.isPending,
      isSuperadmin,
      signin,
      signup,
      signout,
      signoutAll,
      clearSession,
      refetchMe,
      hasPermission,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
