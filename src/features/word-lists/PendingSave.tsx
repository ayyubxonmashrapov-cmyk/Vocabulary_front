import { useEffect } from 'react';
import { useAuth } from '@/features/auth/useAuth';
import { useToggleSaved } from './api';
import { takePendingSave } from './pendingSaveStore';

/** Kirishdan oldin tanlangan so'zni kirgandan keyin saqlaydi. AppLayout'da renderlanadi. */
export function PendingSave() {
  const { isAuthenticated } = useAuth();
  const { mutate } = useToggleSaved();

  useEffect(() => {
    if (!isAuthenticated) return;
    const meaningId = takePendingSave();
    if (meaningId !== null) mutate({ meaningId, saved: true });
  }, [isAuthenticated, mutate]);

  return null;
}
