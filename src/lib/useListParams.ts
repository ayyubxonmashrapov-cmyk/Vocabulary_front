import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

export interface ListParams {
  page: number;
  limit: number;
  search: string;
}

/**
 * Ro'yxat sahifalari uchun `page`, `limit`, `search` ni URL query'da saqlaydi
 * (orqaga tugmasi va havolani ulashish ishlaydi).
 *
 * @example
 * const { params, setPage, setSearch } = useListParams({ limit: 20 });
 * const { data } = languageHooks.useList(params);
 */
export function useListParams(defaults: Partial<ListParams> = {}) {
  const [sp, setSp] = useSearchParams();
  const defLimit = defaults.limit ?? 10;

  const params = useMemo<ListParams>(
    () => ({
      page: Math.max(1, Number(sp.get('page')) || defaults.page || 1),
      limit: Math.min(100, Math.max(1, Number(sp.get('limit')) || defLimit)),
      search: sp.get('search') ?? defaults.search ?? '',
    }),
    [sp, defaults.page, defaults.search, defLimit],
  );

  const update = useCallback(
    (patch: Record<string, string | number | undefined | null>) => {
      setSp(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [k, v] of Object.entries(patch)) {
            if (v === undefined || v === null || v === '') next.delete(k);
            else next.set(k, String(v));
          }
          return next;
        },
        { replace: true },
      );
    },
    [setSp],
  );

  const setPage = useCallback((page: number) => update({ page: page > 1 ? page : null }), [update]);
  const setLimit = useCallback((limit: number) => update({ limit, page: null }), [update]);
  const setSearch = useCallback(
    (search: string) => update({ search: search.trim() || null, page: null }),
    [update],
  );

  /** Qo'shimcha filtrlarni (masalan `languageId`) URL'da o'qish/yozish. */
  const getFilter = useCallback((key: string) => sp.get(key) ?? '', [sp]);
  const setFilter = useCallback(
    (key: string, value: string | number | null | undefined) =>
      update({ [key]: value, page: null }),
    [update],
  );

  return { params, setPage, setLimit, setSearch, getFilter, setFilter };
}
