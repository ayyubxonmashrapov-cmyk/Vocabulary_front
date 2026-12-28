import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useAuth } from '@/features/auth/useAuth';
import { discoveryApi, HISTORY_KEY } from './api';

/** Bir xil so'zni shu vaqt ichida qayta yozmaslik (StrictMode, qayta mount, orqaga/oldinga) */
const VIEW_DEDUPE_MS = 30 * 1000;
let lastView: { wordId: number; at: number } | null = null;

/**
 * SLOT HOOK (Agent D): so'z sahifasi ochilganda POST /me/history/views { wordId }.
 * WordDetailPage har renderda chaqiradi; `wordId` yuklanguncha undefined.
 * Har bir `wordId` uchun bir marta (useEffect), ketma-ket takrorlar tashlab yuboriladi; xatolar jim. Mehmon uchun yozilmaydi.
 */
export function useRecordView(wordId: number | undefined): void {
  const qc = useQueryClient();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!wordId || !isAuthenticated) return;
    // Qisqa kechikish: sahifadan darhol chiqib ketilsa (tez o'tish) — yozilmaydi
    const t = window.setTimeout(() => {
      const now = Date.now();
      if (lastView?.wordId === wordId && now - lastView.at < VIEW_DEDUPE_MS) return;
      lastView = { wordId, at: now };
      discoveryApi
        .recordView(wordId)
        .then(() => qc.invalidateQueries({ queryKey: [...HISTORY_KEY, 'views'] }))
        .catch(() => undefined);
    }, 400);
    return () => window.clearTimeout(t);
  }, [wordId, isAuthenticated, qc]);
}
