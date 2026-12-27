/**
 * dictionary feature yordamchi hook'lari. Barchasi `@/api/resources` dagi umumiy
 * hook'lar ustiga qurilgan — query kalitlari resurs nomi bilan boshlanadi, shuning
 * uchun mutatsiyalardagi invalidatsiya ularni ham yangilaydi.
 */
import { useMutation, useQueries, useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';
import { toast } from 'sonner';
import { getErrorMessage } from '@/api/client';
import {
  dictionaryHooks,
  languageHooks,
  meaningHooks,
  partOfSpeechHooks,
  posPropertyCategoryHooks,
  pronunciationCategoryHooks,
  propertyHooks,
  wordHooks,
} from '@/api/resources';
import type { Dictionary, ID, Property, PropertyCategory, WordDetail } from '@/api/types';

const OPTIONS_LIMIT = 100;

/** Barcha tillar (select uchun). */
export function useLanguages(enabled = true) {
  return languageHooks.useList({ limit: OPTIONS_LIMIT }, { enabled });
}

/** Faol lug'atlar (bosh sahifa: selektor, kartalar, natijalardagi lug'at nomi). */
export function useActiveDictionaries() {
  return dictionaryHooks.useList({ isActive: true, limit: OPTIONS_LIMIT });
}

/** Tilning so'z turkumlari (lug'atning manba tili bo'yicha). */
export function usePartsOfSpeech(languageId: ID | undefined) {
  return partOfSpeechHooks.useList({ languageId, limit: OPTIONS_LIMIT }, { enabled: !!languageId });
}

/** Tilning talaffuz kategoriyalari. */
export function usePronunciationCategories(languageId: ID | undefined) {
  return pronunciationCategoryHooks.useList(
    { languageId, limit: OPTIONS_LIMIT },
    { enabled: !!languageId },
  );
}

export interface AllowedPropertyGroup {
  category: PropertyCategory;
  properties: Property[];
}

/**
 * So'z turkumiga ruxsat etilgan xususiyatlar, kategoriya bo'yicha guruhlangan:
 * pos-property-categories → har bir kategoriya uchun properties.
 */
export function useAllowedProperties(partOfSpeechId: ID | undefined, enabled = true) {
  const links = posPropertyCategoryHooks.useList(
    { partOfSpeechId, limit: OPTIONS_LIMIT },
    { enabled: enabled && !!partOfSpeechId },
  );

  const categories = useMemo(
    () =>
      (links.data?.items ?? [])
        .map((l) => l.propertyCategory)
        .sort((a, b) => a.position - b.position || a.id - b.id),
    [links.data],
  );

  const propertyQueries = useQueries({
    queries: categories.map((c) => {
      const query = { categoryId: c.id, limit: OPTIONS_LIMIT };
      return {
        queryKey: propertyHooks.keys.list(query),
        queryFn: () => propertyHooks.api.list(query),
        enabled,
      };
    }),
  });

  const groups: AllowedPropertyGroup[] = categories.map((category, i) => ({
    category,
    properties: propertyQueries[i]?.data?.items ?? [],
  }));

  const isLoading = links.isLoading || propertyQueries.some((q) => q.isLoading);
  const error = links.error ?? propertyQueries.find((q) => q.error)?.error ?? null;

  return { groups, isLoading, error, refetch: () => void links.refetch() };
}

type WordMeaning = WordDetail['meanings'][number];

/**
 * Ma'nolar tartibini saqlash: yangi tartibda `position = index + 1` bo'lmagan
 * ma'nolar yangilanadi. Optimistik — sahifa darhol yangi tartibni ko'rsatadi.
 */
export function useReorderMeanings(wordId: ID) {
  const qc = useQueryClient();
  const detailKey = wordHooks.keys.detail(wordId);

  return useMutation({
    mutationFn: async (ordered: WordMeaning[]) => {
      const changed = ordered
        .map((m, i) => ({ id: m.id, from: m.position, to: i + 1 }))
        .filter((c) => c.from !== c.to);
      await Promise.all(changed.map((c) => meaningHooks.api.update(c.id, { position: c.to })));
    },
    onMutate: async (ordered) => {
      await qc.cancelQueries({ queryKey: detailKey });
      const prev = qc.getQueryData<WordDetail>(detailKey);
      if (prev) {
        qc.setQueryData<WordDetail>(detailKey, {
          ...prev,
          meanings: ordered.map((m, i) => ({ ...m, position: i + 1 })),
        });
      }
      return { prev };
    },
    onError: (err, _vars, ctx) => {
      if (ctx?.prev) qc.setQueryData(detailKey, ctx.prev);
      toast.error(getErrorMessage(err));
    },
    onSettled: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: wordHooks.keys.all }),
        qc.invalidateQueries({ queryKey: meaningHooks.keys.all }),
      ]),
  });
}

/** Lug'atni faollashtirish / nofaol qilish (o'ziga xos toast bilan). */
export function useToggleDictionaryActive() {
  const update = dictionaryHooks.useUpdate({
    successMessage: false,
    onSuccess: (d) =>
      toast.success(d.isActive ? "Lug'at faollashtirildi" : "Lug'at nofaol qilindi"),
  });
  const toggle = (d: Pick<Dictionary, 'id' | 'isActive'>) =>
    update.mutate({ id: d.id, data: { isActive: !d.isActive } });
  return Object.assign(toggle, { isPending: update.isPending });
}
