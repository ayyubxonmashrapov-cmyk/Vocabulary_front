import {
  hashKey,
  keepPreviousData,
  type QueryClient,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryKey,
  type UseQueryOptions,
} from '@tanstack/react-query';
import { toast } from 'sonner';
import { api, cleanParams, getErrorMessage, unwrap } from './client';
import type { ApiResponse, ID, PageQuery, Paginated } from './types';

/** Oddiy id (`5`) yoki kompozit kalit yo'li (`'3/7'` → `/user-roles/3/7`). */
export type ResourceId = ID | string;

export interface ResourceHooksOptions {
  /** API yo'li (default: `/${resource}`), masalan `'/parts-of-speech'`. */
  path?: string;
  /**
   * Toast'larda ishlatiladigan nom (bosh harf bilan), masalan `'Til'`
   * → "Til qo'shildi", "Til yangilandi", "Til o'chirildi".
   */
  label?: string;
  /** Mutatsiyadan keyin qo'shimcha invalidatsiya qilinadigan resurslar (masalan `['dictionaries']`). */
  invalidates?: string[];
}

export interface MutationExtras<TData, TVars> {
  /** `false` — muvaffaqiyat toast'ini ko'rsatmaslik; string — o'z matningiz. */
  successMessage?: string | false;
  /** `true` — xato toast'ini ko'rsatmaslik (formada o'zingiz ko'rsatsangiz). */
  silentError?: boolean;
  onSuccess?: (data: TData, vars: TVars) => void;
  onError?: (error: unknown, vars: TVars) => void;
}

type ListOptions<T> = Omit<UseQueryOptions<Paginated<T>>, 'queryKey' | 'queryFn'>;
type OneOptions<T> = Omit<UseQueryOptions<T>, 'queryKey' | 'queryFn'>;

/**
 * CRUD resurs uchun react-query hook'lari fabrikasi.
 *
 * Query kalitlari:
 *  - `[resource]`                    — hammasi (invalidatsiya uchun)
 *  - `[resource, 'list', query]`     — ro'yxat
 *  - `[resource, 'detail', id]`      — bitta yozuv
 *
 * @example
 * export const languageHooks = createResourceHooks<Language, CreateLanguageDto, UpdateLanguageDto, LanguageQuery>(
 *   'languages', { label: 'Til' },
 * );
 * const { data, isLoading } = languageHooks.useList({ page: 1, limit: 20, search });
 * const create = languageHooks.useCreate();
 * create.mutate({ title: 'Uzbek', nativeTitle: "O'zbekcha", shortCode: 'uz' });
 */
export function createResourceHooks<
  T,
  CreateDto = Partial<T>,
  UpdateDto = Partial<CreateDto>,
  Query extends object = PageQuery,
  Detail = T,
>(resource: string, opts: ResourceHooksOptions = {}) {
  const path = opts.path ?? `/${resource}`;
  const label = opts.label;

  const keys = {
    all: [resource] as const,
    lists: () => [resource, 'list'] as const,
    list: (query?: Query) => [resource, 'list', query ?? {}] as const,
    details: () => [resource, 'detail'] as const,
    detail: (id: ResourceId) => [resource, 'detail', String(id)] as const,
  };

  const endpoints = {
    list: (query?: Query) =>
      api.get<ApiResponse<Paginated<T>>>(path, { params: cleanParams(query) }).then(unwrap),
    get: (id: ResourceId) => api.get<ApiResponse<Detail>>(`${path}/${id}`).then(unwrap),
    create: (dto: CreateDto) => api.post<ApiResponse<Detail>>(path, dto).then(unwrap),
    update: (id: ResourceId, dto: UpdateDto) =>
      api.patch<ApiResponse<Detail>>(`${path}/${id}`, dto).then(unwrap),
    remove: (id: ResourceId) => api.delete<ApiResponse<unknown>>(`${path}/${id}`).then(unwrap),
  };

  const defaultMsg = {
    create: label ? `${label} qo'shildi` : "Muvaffaqiyatli qo'shildi",
    update: label ? `${label} yangilandi` : 'Muvaffaqiyatli yangilandi',
    remove: label ? `${label} o'chirildi` : "Muvaffaqiyatli o'chirildi",
  };

  /** `exclude` — qayta so'ralmasligi kerak bo'lgan query (masalan, o'chirilgan yozuv detail'i). */
  function useInvalidate() {
    const qc = useQueryClient();
    return (exclude?: QueryKey) => {
      const excludedHash = exclude ? hashKey(exclude) : null;
      return Promise.all(
        [resource, ...(opts.invalidates ?? [])].map((key) =>
          qc.invalidateQueries({
            queryKey: [key] as QueryKey,
            predicate: (q) => q.queryHash !== excludedHash,
          }),
        ),
      );
    };
  }

  /**
   * O'chirilgan yozuvning detail query'sini keshdan olib tashlaydi.
   * Sahifa hali ochiq bo'lsa (kuzatuvchi bor), darhol `removeQueries` qilinsa react-query
   * query'ni qayta yaratib, 404 so'rov yuboradi. Shuning uchun kuzatuvchilar ketguncha kutiladi.
   */
  function forgetDetail(qc: QueryClient, id: ResourceId) {
    const queryKey = keys.detail(id);
    const cache = qc.getQueryCache();
    const query = cache.find({ queryKey, exact: true });
    if (!query) return;
    void qc.cancelQueries({ queryKey, exact: true });
    if (query.getObserversCount() === 0) {
      qc.removeQueries({ queryKey, exact: true });
      return;
    }
    const unsubscribe = cache.subscribe((event) => {
      if (event.query !== query || event.type !== 'observerRemoved') return;
      if (query.getObserversCount() > 0) return;
      unsubscribe();
      qc.removeQueries({ queryKey, exact: true });
    });
  }

  function handlers<TData, TVars>(
    kind: keyof typeof defaultMsg,
    extras: MutationExtras<TData, TVars> | undefined,
    invalidate: (vars: TVars) => Promise<unknown>,
  ) {
    return {
      onSuccess: async (data: TData, vars: TVars) => {
        await invalidate(vars);
        if (extras?.successMessage !== false) {
          toast.success(extras?.successMessage ?? defaultMsg[kind]);
        }
        extras?.onSuccess?.(data, vars);
      },
      onError: (error: unknown, vars: TVars) => {
        if (!extras?.silentError) toast.error(getErrorMessage(error));
        extras?.onError?.(error, vars);
      },
    };
  }

  /** Sahifalangan ro'yxat. Sahifa almashganda eski ma'lumot ko'rinib turadi. */
  function useList(query?: Query, options?: ListOptions<T>) {
    return useQuery({
      queryKey: keys.list(query),
      queryFn: () => endpoints.list(query),
      placeholderData: keepPreviousData,
      ...options,
    });
  }

  /** Bitta yozuv. `id` bo'sh bo'lsa so'rov yuborilmaydi. */
  function useOne(id: ResourceId | null | undefined, options?: OneOptions<Detail>) {
    return useQuery({
      queryKey: keys.detail(id ?? ''),
      queryFn: () => endpoints.get(id as ResourceId),
      enabled: id !== null && id !== undefined && id !== '',
      ...options,
    } as UseQueryOptions<Detail>);
  }

  /** `mutate(dto)` */
  function useCreate(extras?: MutationExtras<Detail, CreateDto>) {
    const invalidate = useInvalidate();
    return useMutation({
      mutationFn: (dto: CreateDto) => endpoints.create(dto),
      ...handlers('create', extras, () => invalidate()),
    });
  }

  /** `mutate({ id, data })` */
  function useUpdate(extras?: MutationExtras<Detail, { id: ResourceId; data: UpdateDto }>) {
    const invalidate = useInvalidate();
    return useMutation({
      mutationFn: ({ id, data }: { id: ResourceId; data: UpdateDto }) => endpoints.update(id, data),
      ...handlers('update', extras, () => invalidate()),
    });
  }

  /** `mutate(id)` */
  function useRemove(extras?: MutationExtras<unknown, ResourceId>) {
    const qc = useQueryClient();
    const invalidate = useInvalidate();
    return useMutation({
      mutationFn: (id: ResourceId) => endpoints.remove(id),
      ...handlers('remove', extras, (id: ResourceId) => {
        // O'chirilgan yozuvning detail so'rovi qayta yuborilib 404 bermasligi uchun
        forgetDetail(qc, id);
        return invalidate(keys.detail(id));
      }),
    });
  }

  return { resource, path, keys, api: endpoints, useList, useOne, useCreate, useUpdate, useRemove };
}

export type ResourceHooks<
  T,
  CreateDto = Partial<T>,
  UpdateDto = Partial<CreateDto>,
  Query extends object = PageQuery,
  Detail = T,
> = ReturnType<typeof createResourceHooks<T, CreateDto, UpdateDto, Query, Detail>>;
