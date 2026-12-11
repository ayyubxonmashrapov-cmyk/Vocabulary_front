import { setAuthFailureHandler } from '@/api/client';
import { AUTH_ME_KEY } from '@/features/auth/api';
import { queryClient } from './queryClient';
import { router } from './router';

const PUBLIC_PATHS = ['/login', '/signup'];

/**
 * Refresh muvaffaqiyatsiz bo'lganda (sessiya tugagan): auth keshini tozalaydi va
 * `/login?next=<joriy sahifa>` ga yo'naltiradi. main.tsx'da bir marta chaqiriladi.
 */
export function installAuthBridge() {
  setAuthFailureHandler(() => {
    queryClient.setQueryData(AUTH_ME_KEY, null);
    const { pathname, search } = router.state.location;
    if (PUBLIC_PATHS.includes(pathname)) return;
    void router.navigate(`/login?next=${encodeURIComponent(pathname + search)}`, { replace: true });
  });
}
