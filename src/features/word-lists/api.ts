/**
 * word-lists API (Agent L). Endpointlar: Vocabulary/docs/learner-features-contract.md § Agent L.
 * Query kalitlari 'word-lists' yoki 'saved' bilan boshlanadi.
 */
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';
import { api, cleanParams, getErrorMessage, getErrorStatus, unwrap } from '@/api/client';
import type { ApiResponse, ID, Paginated } from '@/api/types';
import { fetchSavedStatus, loadSavedStatus } from './savedStatusBatcher';
import type {
  AddWordListItemDto,
  CreateWordListDto,
  SavedStatus,
  ToggleSavedResult,
  UpdateWordListDto,
  WordList,
  WordListEntry,
  WordListItemsQuery,
  WordListSummary,
} from './types';

export const WORD_LISTS_KEY = ['word-lists'] as const;
export const SAVED_KEY = ['saved'] as const;

export const wordListKeys = {
  all: WORD_LISTS_KEY,
  mine: [...WORD_LISTS_KEY, 'mine'] as const,
  detail: (id: ID) => [...WORD_LISTS_KEY, 'detail', id] as const,
  items: (id: ID, q?: WordListItemsQuery) => [...WORD_LISTS_KEY, 'items', id, q ?? {}] as const,
};

export const savedKeys = {
  all: SAVED_KEY,
  status: (meaningId: ID) => [...SAVED_KEY, 'status', meaningId] as const,
};

export const wordListsApi = {
  mine: () =>
    api.get<ApiResponse<{ items: WordListSummary[] }>>('/word-lists').then((r) => unwrap(r).items),
  get: (id: ID) => api.get<ApiResponse<WordList>>(`/word-lists/${id}`).then(unwrap),
  create: (dto: CreateWordListDto) =>
    api.post<ApiResponse<WordList>>('/word-lists', dto).then(unwrap),
  update: (id: ID, dto: UpdateWordListDto) =>
    api.patch<ApiResponse<WordList>>(`/word-lists/${id}`, dto).then(unwrap),
  remove: (id: ID) => api.delete(`/word-lists/${id}`),
  items: (id: ID, q?: WordListItemsQuery) =>
    api
      .get<ApiResponse<Paginated<WordListEntry>>>(`/word-lists/${id}/items`, {
        params: cleanParams(q),
      })
      .then(unwrap),
  addItem: (id: ID, dto: AddWordListItemDto) =>
    api.post<ApiResponse<WordListEntry>>(`/word-lists/${id}/items`, dto).then(unwrap),
  removeItem: (id: ID, meaningId: ID) => api.delete(`/word-lists/${id}/items/${meaningId}`),
  /** GET /saved/status — to'g'ridan-to'g'ri emas, `useSavedStatus` (batcher) orqali ishlating */
  status: fetchSavedStatus,
  toggle: (meaningId: ID, saved?: boolean) =>
    api.post<ApiResponse<ToggleSavedResult>>('/saved/toggle', { meaningId, saved }).then(unwrap),
};

/* ------------------------------------------------------------------ */
/* Queries                                                             */
/* ------------------------------------------------------------------ */

/** Mening ro'yxatlarim (default "Saqlanganlar" birinchi). */
export function useMyWordLists(enabled = true) {
  return useQuery({ queryKey: wordListKeys.mine, queryFn: wordListsApi.mine, enabled });
}

export function useWordList(id: ID | undefined) {
  return useQuery({
    queryKey: wordListKeys.detail(id ?? 0),
    queryFn: () => wordListsApi.get(id!),
    enabled: !!id,
    retry: (count, err) => getErrorStatus(err) !== 404 && count < 2,
  });
}

export function useWordListItems(id: ID | undefined, q: WordListItemsQuery) {
  return useQuery({
    queryKey: wordListKeys.items(id ?? 0, q),
    queryFn: () => wordListsApi.items(id!, q),
    enabled: !!id,
    placeholderData: keepPreviousData,
  });
}

/** Bitta ma'noning saqlanganlik holati. Bir vaqtda render bo'lgan tugmalar bitta so'rovga yig'iladi. */
export function useSavedStatus(meaningId: ID | null | undefined) {
  return useQuery({
    queryKey: savedKeys.status(meaningId ?? 0),
    queryFn: () => loadSavedStatus(meaningId!),
    enabled: !!meaningId,
    staleTime: 60_000,
  });
}

/* ------------------------------------------------------------------ */
/* Mutations                                                           */
/* ------------------------------------------------------------------ */

const emptyStatus = (meaningId: ID): SavedStatus => ({ meaningId, inDefault: false, listIds: [] });

/** Keshdagi holatni optimistik o'zgartiradi, eski qiymatni qaytaradi (rollback uchun). */
async function patchStatus(
  qc: QueryClient,
  meaningId: ID,
  fn: (s: SavedStatus) => SavedStatus,
): Promise<SavedStatus | undefined> {
  const key = savedKeys.status(meaningId);
  await qc.cancelQueries({ queryKey: key });
  const prev = qc.getQueryData<SavedStatus>(key);
  qc.setQueryData<SavedStatus>(key, fn(prev ?? emptyStatus(meaningId)));
  return prev;
}

function invalidateAll(qc: QueryClient) {
  void qc.invalidateQueries({ queryKey: SAVED_KEY });
  void qc.invalidateQueries({ queryKey: WORD_LISTS_KEY });
  // Saqlash XP va streak beradi (header badge, /progress savedCount) — study kalitlari ham yangilanadi
  void qc.invalidateQueries({ queryKey: ['study'] });
}

/** Yulduzcha: "Saqlanganlar"ga qo'shish/olib tashlash (optimistik). */
export function useToggleSaved() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ meaningId, saved }: { meaningId: ID; saved: boolean }) =>
      wordListsApi.toggle(meaningId, saved),
    onMutate: async ({ meaningId, saved }) => ({
      prev: await patchStatus(qc, meaningId, (s) => ({ ...s, inDefault: saved })),
    }),
    onSuccess: (res) => {
      toast.success(res.saved ? "Saqlanganlarga qo'shildi" : 'Saqlanganlardan olib tashlandi');
    },
    onError: (err, { meaningId }, ctx) => {
      qc.setQueryData(savedKeys.status(meaningId), ctx?.prev);
      toast.error(getErrorMessage(err));
    },
    onSettled: () => invalidateAll(qc),
  });
}

/** Ma'noni ro'yxatga qo'shish yoki olib tashlash (popover/modal'dagi belgilash). */
export function useSetListMembership() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      list,
      meaningId,
      member,
    }: {
      list: Pick<WordList, 'id' | 'isDefault'>;
      meaningId: ID;
      member: boolean;
    }) => {
      if (member) await wordListsApi.addItem(list.id, { meaningId });
      else await wordListsApi.removeItem(list.id, meaningId);
    },
    onMutate: async ({ list, meaningId, member }) => ({
      prev: await patchStatus(qc, meaningId, (s) => {
        const listIds = member
          ? [...new Set([...s.listIds, list.id])]
          : s.listIds.filter((id) => id !== list.id);
        return { ...s, listIds, inDefault: list.isDefault ? member : s.inDefault };
      }),
    }),
    onError: (err, { meaningId }, ctx) => {
      qc.setQueryData(savedKeys.status(meaningId), ctx?.prev);
      // Allaqachon olib tashlangan bo'lsa — holat baribir to'g'ri
      if (getErrorStatus(err) !== 404) toast.error(getErrorMessage(err));
    },
    onSettled: () => invalidateAll(qc),
  });
}

export function useCreateWordList() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: wordListsApi.create,
    onSuccess: () => void qc.invalidateQueries({ queryKey: WORD_LISTS_KEY }),
  });
}

export function useUpdateWordList() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: ID; data: UpdateWordListDto }) =>
      wordListsApi.update(id, data),
    onSuccess: () => void qc.invalidateQueries({ queryKey: WORD_LISTS_KEY }),
  });
}

export function useDeleteWordList() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: ID) => wordListsApi.remove(id),
    onSuccess: (_res, id) => {
      qc.removeQueries({ queryKey: wordListKeys.detail(id) });
      qc.removeQueries({ queryKey: [...WORD_LISTS_KEY, 'items', id] });
      invalidateAll(qc);
      toast.success("Ro'yxat o'chirildi");
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
}

/** Ro'yxat sahifasidan elementni olib tashlash. */
export function useRemoveListItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ listId, meaningId }: { listId: ID; meaningId: ID }) =>
      wordListsApi.removeItem(listId, meaningId),
    onSuccess: () => toast.success("Ro'yxatdan olib tashlandi"),
    onError: (err) => {
      if (getErrorStatus(err) !== 404) toast.error(getErrorMessage(err));
    },
    onSettled: () => invalidateAll(qc),
  });
}
