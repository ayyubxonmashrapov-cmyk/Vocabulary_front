/**
 * word-relations API (Agent R). Endpointlar: Vocabulary/docs/learner-features-contract.md § Agent R.
 * Query kalitlari 'word-relations' bilan boshlanadi.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api, getErrorMessage, unwrap } from '@/api/client';
import type { ApiResponse, ID } from '@/api/types';
import { findLocalWord } from '@/features/offline/store';
import type {
  CreateWordRelationDto,
  UpdateWordRelationDto,
  WordRelation,
  WordRelationsResponse,
} from './types';

export const WORD_RELATIONS_KEY = ['word-relations'] as const;

export const wordRelationKeys = {
  all: WORD_RELATIONS_KEY,
  forWord: (wordId: ID) => [...WORD_RELATIONS_KEY, 'word', String(wordId)] as const,
};

export const wordRelationsApi = {
  forWord: (wordId: ID) =>
    api
      .get<ApiResponse<WordRelationsResponse>>('/word-relations', { params: { wordId } })
      .then(unwrap),
  create: (dto: CreateWordRelationDto) =>
    api.post<ApiResponse<{ items: WordRelation[] }>>('/word-relations', dto).then(unwrap),
  update: (id: ID, dto: UpdateWordRelationDto) =>
    api.patch<ApiResponse<WordRelation>>(`/word-relations/${id}`, dto).then(unwrap),
  /** `pair` (default true): simmetrik turlarda teskari qator ham o'chadi */
  remove: (id: ID, pair = true) =>
    api
      .delete<ApiResponse<{ count: number }>>(`/word-relations/${id}`, { params: { pair } })
      .then(unwrap),
};

export function useWordRelations(wordId: ID | undefined) {
  return useQuery({
    queryKey: wordRelationKeys.forWord(wordId ?? 0),
    queryFn: async (): Promise<WordRelationsResponse> => {
      const id = wordId as ID;
      const local = await findLocalWord(id);
      return local ? { wordId: id, groups: local.word.relations } : wordRelationsApi.forWord(id);
    },
    enabled: !!wordId,
  });
}

/** Xatoni forma o'zi ko'rsatadi (ResourceFormModal), shuning uchun bu yerda toast faqat muvaffaqiyatda. */
export function useCreateWordRelation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: wordRelationsApi.create,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: WORD_RELATIONS_KEY });
      toast.success("Aloqa qo'shildi");
    },
  });
}

export function useRemoveWordRelation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: ID) => wordRelationsApi.remove(id),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: WORD_RELATIONS_KEY });
      toast.success("Aloqa o'chirildi");
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
}
