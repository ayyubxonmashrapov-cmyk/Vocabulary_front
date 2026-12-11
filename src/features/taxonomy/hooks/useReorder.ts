import { useMutation, useQueryClient, type QueryKey } from '@tanstack/react-query';
import { toast } from 'sonner';
import { getErrorMessage } from '@/api/client';
import type { Paginated } from '@/api/types';

interface Positioned {
  id: number;
  position: number;
}

interface MoveVars<T extends Positioned> {
  /** Joriy tartibdagi TO'LIQ ro'yxat (filtrlanmagan) */
  items: T[];
  index: number;
  direction: -1 | 1;
}

export interface UseReorderOptions<T extends Positioned> {
  /** Yangi `position` li yozuvni saqlash (`(item) => hooks.api.update(item.id, { position: item.position })`) */
  update: (item: T) => Promise<unknown>;
  /** Optimistik yangilanadigan ro'yxat kaliti (`hooks.keys.list(query)`) */
  listKey: QueryKey;
  /** Yakunda invalidatsiya qilinadigan kalit (`hooks.keys.all`) */
  invalidateKey: QueryKey;
}

/** Qo'shni ikki elementni almashtirib, pozitsiyalarni 1..n ko'rinishida normallashtiradi. */
function reorder<T extends Positioned>({ items, index, direction }: MoveVars<T>): T[] {
  const next = [...items];
  const target = index + direction;
  [next[index], next[target]] = [next[target], next[index]];
  return next.map((item, i) => ({ ...item, position: i + 1 }));
}

/**
 * Yuqoriga/pastga ko'chirish. Backend'da "reorder" endpointi yo'q, shuning uchun
 * o'zgargan har bir yozuvga `PATCH { position }` yuboriladi (pozitsiyalar 1..n bo'lib qoladi).
 * Ro'yxat darhol (optimistik) yangilanadi, xatoda qayta yuklanadi.
 */
export function useReorder<T extends Positioned>({
  update,
  listKey,
  invalidateKey,
}: UseReorderOptions<T>) {
  const qc = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (vars: MoveVars<T>) => {
      const before = new Map(vars.items.map((i) => [i.id, i.position]));
      const changed = reorder(vars).filter((i) => before.get(i.id) !== i.position);
      await Promise.all(changed.map((i) => update(i)));
    },
    onMutate: async (vars) => {
      await qc.cancelQueries({ queryKey: listKey });
      const reordered = reorder(vars);
      qc.setQueryData<Paginated<T>>(listKey, (old) => (old ? { ...old, items: reordered } : old));
    },
    onError: (err) => toast.error(getErrorMessage(err)),
    onSettled: () => qc.invalidateQueries({ queryKey: invalidateKey }),
  });

  const move = (items: T[], index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= items.length || mutation.isPending) return;
    mutation.mutate({ items, index, direction });
  };

  return { move, isPending: mutation.isPending };
}
