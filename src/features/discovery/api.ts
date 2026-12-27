/**
 * discovery API (Agent D). Endpointlar: Vocabulary/docs/learner-features-contract.md § Agent D.
 * Query kalitlari: ['word-of-the-day', ...], ['history', ...], ['words', 'suggest' | 'did-you-mean' | 'search' | 'search-meanings', ...]
 * (`words` bilan boshlangani uchun so'z mutatsiyalaridagi invalidatsiya ularni ham yangilaydi).
 */
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api, cleanParams, getErrorMessage, unwrap } from '@/api/client';
import type { ApiResponse, Paginated, WordListItem } from '@/api/types';
import { useAuth } from '@/features/auth/useAuth';
import {
  didYouMean,
  searchMeanings,
  searchWords,
  suggestWords,
  type LocalDictionary,
} from '@/features/offline/search';
import { getLocalDictionaries } from '@/features/offline/store';
import type {
  DidYouMeanItem,
  MeaningHit,
  RecordSearchDto,
  SearchHistoryItem,
  SearchMeaningsQuery,
  SuggestItem,
  WordOfTheDay,
  WordOfTheDayEntry,
  WordSearchQuery,
  WordViewItem,
} from './types';
import { isMeaningfulQuery, normalizeText } from './utils';

export const WORD_OF_THE_DAY_KEY = ['word-of-the-day'] as const;
export const HISTORY_KEY = ['history'] as const;

export const discoveryKeys = {
  wotdToday: () => [...WORD_OF_THE_DAY_KEY, 'today'] as const,
  wotdHistory: (limit: number) => [...WORD_OF_THE_DAY_KEY, 'history', limit] as const,
  views: (limit: number) => [...HISTORY_KEY, 'views', limit] as const,
  searches: (limit: number) => [...HISTORY_KEY, 'searches', limit] as const,
  suggest: (q: string, dictionaryId?: number) => ['words', 'suggest', { q, dictionaryId }] as const,
  didYouMean: (q: string, dictionaryId?: number) =>
    ['words', 'did-you-mean', { q, dictionaryId }] as const,
  words: (query: WordSearchQuery) => ['words', 'search', query] as const,
  meanings: (query: SearchMeaningsQuery) => ['words', 'search-meanings', query] as const,
};

/** Massivlarni `a1,b2` ko'rinishida yuboradi (backend ikkala shaklni ham qabul qiladi) */
const joinCefr = <T extends { cefr?: string[] }>(q: T) => ({
  ...q,
  cefr: q.cefr?.length ? q.cefr.join(',') : undefined,
});

export const discoveryApi = {
  wordOfTheDay: (date?: string) =>
    api
      .get<ApiResponse<WordOfTheDay>>('/word-of-the-day', { params: cleanParams({ date }) })
      .then(unwrap),
  wotdHistory: (limit: number) =>
    api
      .get<ApiResponse<{ items: WordOfTheDayEntry[] }>>('/word-of-the-day/history', {
        params: { limit },
      })
      .then(unwrap),
  setWordOfTheDay: (date: string, wordId: number) =>
    api.put<ApiResponse<WordOfTheDayEntry>>(`/word-of-the-day/${date}`, { wordId }).then(unwrap),

  recordView: (wordId: number) =>
    api
      .post<ApiResponse<{ wordId: number; viewCount: number; lastViewedAt: string }>>(
        '/me/history/views',
        { wordId },
      )
      .then(unwrap),
  views: (limit: number) =>
    api
      .get<ApiResponse<{ items: WordViewItem[] }>>('/me/history/views', { params: { limit } })
      .then(unwrap),
  removeView: (wordId: number) => api.delete(`/me/history/views/${wordId}`),
  clearViews: () => api.delete<ApiResponse<{ count: number }>>('/me/history/views').then(unwrap),

  recordSearch: (dto: RecordSearchDto) =>
    api.post<ApiResponse<SearchHistoryItem>>('/me/history/searches', dto).then(unwrap),
  searches: (limit: number) =>
    api
      .get<ApiResponse<{ items: SearchHistoryItem[] }>>('/me/history/searches', {
        params: { limit },
      })
      .then(unwrap),
  removeSearch: (id: number) => api.delete(`/me/history/searches/${id}`),
  clearSearches: () =>
    api.delete<ApiResponse<{ count: number }>>('/me/history/searches').then(unwrap),
  clearAll: () =>
    api.delete<ApiResponse<{ views: number; searches: number }>>('/me/history').then(unwrap),

  suggest: (q: string, dictionaryId?: number, limit = 8) =>
    api
      .get<ApiResponse<{ items: SuggestItem[] }>>('/search/suggest', {
        params: cleanParams({ q, dictionaryId, limit }),
      })
      .then(unwrap),
  didYouMean: (q: string, dictionaryId?: number) =>
    api
      .get<ApiResponse<{ items: DidYouMeanItem[] }>>('/search/did-you-mean', {
        params: cleanParams({ q, dictionaryId }),
      })
      .then(unwrap),
  meanings: (query: SearchMeaningsQuery) =>
    api
      .get<ApiResponse<Paginated<MeaningHit>>>('/search/meanings', {
        params: cleanParams(joinCefr(query)),
      })
      .then(unwrap),
  words: (query: WordSearchQuery) =>
    api
      .get<ApiResponse<Paginated<WordListItem>>>('/words', {
        params: cleanParams(joinCefr(query)),
      })
      .then(unwrap),
};

/* ------------------------------------------------------------------ */
/* Kun so'zi                                                           */
/* ------------------------------------------------------------------ */

export function useWordOfTheDay() {
  return useQuery({
    queryKey: discoveryKeys.wotdToday(),
    queryFn: () => discoveryApi.wordOfTheDay(),
    staleTime: 10 * 60 * 1000,
  });
}

export function useWotdHistory(limit: number) {
  return useQuery({
    queryKey: discoveryKeys.wotdHistory(limit),
    queryFn: () => discoveryApi.wotdHistory(limit),
    placeholderData: keepPreviousData,
  });
}

export function useSetWordOfTheDay() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ date, wordId }: { date: string; wordId: number }) =>
      discoveryApi.setWordOfTheDay(date, wordId),
    onSuccess: () => {
      toast.success("Kun so'zi yangilandi");
      return qc.invalidateQueries({ queryKey: WORD_OF_THE_DAY_KEY });
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
}

/* ------------------------------------------------------------------ */
/* Tarix                                                               */
/* ------------------------------------------------------------------ */

export function useRecentViews(limit: number, enabled = true) {
  return useQuery({
    queryKey: discoveryKeys.views(limit),
    queryFn: () => discoveryApi.views(limit),
    enabled,
  });
}

export function useRecentSearches(limit: number, enabled = true) {
  return useQuery({
    queryKey: discoveryKeys.searches(limit),
    queryFn: () => discoveryApi.searches(limit),
    enabled,
    staleTime: 30 * 1000,
  });
}

/** Tarix mutatsiyalari: bitta yozuvni o'chirish / tozalash. Muvaffaqiyatdan keyin ['history'] yangilanadi. */
export function useHistoryMutation<TVars>(
  fn: (vars: TVars) => Promise<unknown>,
  successMessage?: string,
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      if (successMessage) toast.success(successMessage);
      return qc.invalidateQueries({ queryKey: HISTORY_KEY });
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
}

/** Ketma-ket bir xil so'rovni qayta yozmaslik uchun (backend ham 10 daqiqalik dedupe qiladi) */
const SEARCH_RECORD_DEDUPE_MS = 60 * 1000;
let lastRecorded: { key: string; at: number } | null = null;

/**
 * Qidiruvni tarixga yozadi (faqat tizimga kirganlar va ma'noli so'rovlar: ≥ 2 belgi). Xatolar jimgina e'tiborsiz qoldiriladi.
 * `force` — tanlov/natija bosilganda resultCount ni yangilash uchun dedupe'ni chetlab o'tadi.
 */
export function useRecordSearch() {
  const qc = useQueryClient();
  const { isAuthenticated } = useAuth();
  return (dto: RecordSearchDto, force = false) => {
    if (!isAuthenticated || !isMeaningfulQuery(dto.query)) return;
    const key = `${normalizeText(dto.query)}|${dto.dictionaryId ?? ''}`;
    const now = Date.now();
    if (!force && lastRecorded?.key === key && now - lastRecorded.at < SEARCH_RECORD_DEDUPE_MS) {
      return;
    }
    lastRecorded = { key, at: now };
    discoveryApi
      .recordSearch({ ...dto, query: dto.query.trim().slice(0, 128) })
      .then(() => qc.invalidateQueries({ queryKey: [...HISTORY_KEY, 'searches'] }))
      .catch(() => undefined);
  };
}

/* ------------------------------------------------------------------ */
/* Qidiruv                                                             */
/* ------------------------------------------------------------------ */

/** Lug'at yuklab olingan bo'lsa shu yerda, aks holda serverda qidiradi (natija shakli bir xil) */
async function searchIn<T>(
  dictionaryId: number | undefined,
  local: (dictionaries: LocalDictionary[]) => T,
  remote: () => Promise<T>,
): Promise<T> {
  const dictionaries = await getLocalDictionaries(dictionaryId);
  return dictionaries ? local(dictionaries) : remote();
}

export function useSuggest(q: string, dictionaryId: number | undefined, enabled: boolean) {
  const nq = normalizeText(q);
  return useQuery({
    queryKey: discoveryKeys.suggest(nq, dictionaryId),
    queryFn: () =>
      searchIn(
        dictionaryId,
        (local) => ({ items: suggestWords(local, nq) }),
        () => discoveryApi.suggest(nq, dictionaryId),
      ),
    enabled: enabled && nq.length > 0,
    placeholderData: keepPreviousData,
    staleTime: 60 * 1000,
  });
}

export function useDidYouMean(q: string, dictionaryId: number | undefined, enabled: boolean) {
  const nq = normalizeText(q);
  return useQuery({
    queryKey: discoveryKeys.didYouMean(nq, dictionaryId),
    queryFn: () =>
      searchIn(
        dictionaryId,
        (local) => ({ items: didYouMean(local, nq) }),
        () => discoveryApi.didYouMean(nq, dictionaryId),
      ),
    enabled: enabled && nq.length >= 2,
    staleTime: 60 * 1000,
  });
}

export function useWordSearch(query: WordSearchQuery, enabled = true) {
  return useQuery({
    queryKey: discoveryKeys.words(query),
    queryFn: () =>
      searchIn(
        query.dictionaryId,
        (local) => searchWords(local, query),
        () => discoveryApi.words(query),
      ),
    enabled: enabled && query.search.length > 0,
    placeholderData: keepPreviousData,
  });
}

export function useMeaningSearch(query: SearchMeaningsQuery, enabled = true) {
  return useQuery({
    queryKey: discoveryKeys.meanings(query),
    queryFn: () =>
      searchIn(
        query.dictionaryId,
        (local) => searchMeanings(local, query),
        () => discoveryApi.meanings(query),
      ),
    enabled: enabled && query.q.length > 0,
    placeholderData: keepPreviousData,
  });
}
