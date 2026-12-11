import { useCallback, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { languageHooks } from '@/api/resources';
import type { Language } from '@/api/types';
import { storage } from '@/lib/storage';
import { FULL_LIST_LIMIT } from '../lib/utils';

const STORAGE_KEY = 'taxonomy.languageId';
const PARAM = 'languageId';

/** Til tanlanganda tozalanadigan (tilga bog'liq) URL parametrlari. */
const LANGUAGE_DEPENDENT_PARAMS = ['page', 'search', 'categoryId'];

export interface LanguageScope {
  languages: Language[];
  /** Tanlangan til (hali tanlanmagan yoki tillar yo'q bo'lsa — `null`) */
  language: Language | null;
  languageId: number | null;
  setLanguageId: (id: number) => void;
  isLoading: boolean;
  error: unknown;
  refetch: () => void;
}

/**
 * Taksonomiya sahifalari uchun joriy til: URL'dagi `?languageId=` da saqlanadi.
 * Parametr bo'lmasa yoki noto'g'ri bo'lsa — oxirgi tanlangan til (localStorage) yoki
 * birinchi til avtomatik tanlanadi. Shu sababli bo'limlar orasida o'tganda til saqlanib qoladi.
 */
export function useLanguageScope(): LanguageScope {
  const [sp, setSp] = useSearchParams();
  const list = languageHooks.useList({ limit: FULL_LIST_LIMIT });
  const languages = useMemo(() => list.data?.items ?? [], [list.data]);

  const rawId = Number(sp.get(PARAM));
  const language = languages.find((l) => l.id === rawId) ?? null;

  const writeId = useCallback(
    (id: number, resetDependent: boolean) => {
      storage.set(STORAGE_KEY, String(id));
      setSp(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set(PARAM, String(id));
          if (resetDependent) LANGUAGE_DEPENDENT_PARAMS.forEach((k) => next.delete(k));
          return next;
        },
        { replace: true },
      );
    },
    [setSp],
  );

  // Til tanlanmagan bo'lsa — avtomatik tanlash
  useEffect(() => {
    if (language || languages.length === 0) return;
    const stored = Number(storage.get(STORAGE_KEY));
    const fallback = languages.find((l) => l.id === stored) ?? languages[0];
    writeId(fallback.id, false);
  }, [language, languages, writeId]);

  const setLanguageId = useCallback(
    (id: number) => {
      if (id !== language?.id) writeId(id, true);
    },
    [language?.id, writeId],
  );

  return {
    languages,
    language,
    languageId: language?.id ?? null,
    setLanguageId,
    isLoading: list.isLoading,
    error: list.error,
    refetch: () => void list.refetch(),
  };
}
