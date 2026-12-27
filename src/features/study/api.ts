/**
 * study API (Agent S). Endpointlar: Vocabulary/docs/learner-features-contract.md § Agent S.
 * Query kalitlari 'study' bilan boshlanadi (masalan ['study', 'streak']).
 */
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';
import { api, cleanParams, getErrorMessage, unwrap } from '@/api/client';
import type { ApiResponse, Paginated } from '@/api/types';
import type {
  ActivitySummary,
  CardsSummary,
  Progress,
  QuizAnswerDto,
  QuizAttemptItem,
  QuizQuestionResult,
  QuizStart,
  QuizSubmitResult,
  ReviewCard,
  ReviewGrade,
  ReviewResult,
  StartQuizDto,
  StudyQueue,
  WordListBrief,
} from './types';

export const STUDY_KEY = ['study'] as const;
export const STUDY_STREAK_KEY = ['study', 'streak'] as const;

export const studyKeys = {
  all: STUDY_KEY,
  streak: STUDY_STREAK_KEY,
  summary: [...STUDY_KEY, 'summary'] as const,
  queue: (listId?: number) => [...STUDY_KEY, 'queue', { listId: listId ?? null }] as const,
  progress: [...STUDY_KEY, 'progress'] as const,
  attempts: (page: number) => [...STUDY_KEY, 'quiz-attempts', page] as const,
  lists: [...STUDY_KEY, 'lists'] as const,
};

export const studyApi = {
  streak: () => api.get<ApiResponse<ActivitySummary>>('/study/streak').then(unwrap),
  summary: () => api.get<ApiResponse<CardsSummary>>('/study/cards/summary').then(unwrap),
  queue: (q: { listId?: number; limit?: number; newLimit?: number }) =>
    api.get<ApiResponse<StudyQueue>>('/study/queue', { params: cleanParams(q) }).then(unwrap),
  addCard: (meaningId: number) =>
    api.post<ApiResponse<ReviewCard>>('/study/cards', { meaningId }).then(unwrap),
  sync: (listId?: number) =>
    api
      .post<ApiResponse<{ created: number }>>('/study/cards/sync', cleanParams({ listId }) ?? {})
      .then(unwrap),
  review: (id: number, grade: ReviewGrade) =>
    api.post<ApiResponse<ReviewResult>>(`/study/cards/${id}/review`, { grade }).then(unwrap),
  removeCard: (id: number) => api.delete<ApiResponse<object>>(`/study/cards/${id}`).then(unwrap),
  startQuiz: (dto: StartQuizDto) =>
    api.post<ApiResponse<QuizStart>>('/study/quiz', cleanParams(dto)).then(unwrap),
  answer: (attemptId: number, dto: QuizAnswerDto) =>
    api.post<ApiResponse<QuizQuestionResult>>(`/study/quiz/${attemptId}/answer`, dto).then(unwrap),
  submit: (attemptId: number, body: { answers: QuizAnswerDto[]; durationMs?: number }) =>
    api.post<ApiResponse<QuizSubmitResult>>(`/study/quiz/${attemptId}/submit`, body).then(unwrap),
  attempts: (page: number, limit = 10) =>
    api
      .get<ApiResponse<Paginated<QuizAttemptItem>>>('/study/quiz/attempts', {
        params: { page, limit },
      })
      .then(unwrap),
  progress: () => api.get<ApiResponse<Progress>>('/study/progress').then(unwrap),
  updateGoal: (dailyGoalXp: number) =>
    api.patch<ApiResponse<ActivitySummary>>('/study/progress/goal', { dailyGoalXp }).then(unwrap),
  /** Agent L endpointi — faqat URL orqali (import qilinmaydi) */
  lists: () =>
    api.get<ApiResponse<{ items: WordListBrief[] }>>('/word-lists').then((r) => unwrap(r).items),
};

/**
 * Review/quizdan keyin streak, progress, summary yangilanadi.
 * Faol sessiya navbati (`session` kalitli) qayta yuklanmaydi — u o'z holatini saqlaydi.
 */
export function invalidateStudy(qc: QueryClient) {
  return qc.invalidateQueries({
    queryKey: STUDY_KEY,
    predicate: (q) => !(q.queryKey[1] === 'queue' && q.queryKey[4] != null),
  });
}

/** Streak'ni javobdagi `activity` bilan darhol yangilaydi (qayta so'rovsiz) */
function setStreak(qc: QueryClient, activity: ActivitySummary) {
  qc.setQueryData(STUDY_STREAK_KEY, activity);
}

export function useStreak(enabled = true) {
  return useQuery({
    queryKey: STUDY_STREAK_KEY,
    queryFn: studyApi.streak,
    enabled,
    staleTime: 60_000,
  });
}

export function useCardsSummary() {
  return useQuery({ queryKey: studyKeys.summary, queryFn: studyApi.summary });
}

/**
 * Takrorlash navbati. `session` berilsa — har bir sessiya raundi uchun alohida, keshlanmaydigan so'rov
 * (sessiya kartalarni o'z holatida saqlaydi, fondagi yangilanishlar uni buzmaydi).
 */
export function useStudyQueue(listId?: number, opts: { limit?: number; session?: number } = {}) {
  const limit = opts.limit ?? 20;
  const isSession = opts.session !== undefined;
  return useQuery({
    queryKey: [...studyKeys.queue(listId), limit, opts.session ?? null],
    queryFn: () => studyApi.queue({ listId, limit }),
    staleTime: isSession ? 0 : 10_000,
    gcTime: isSession ? 0 : undefined,
    refetchOnWindowFocus: false,
  });
}

export function useMyLists() {
  return useQuery({ queryKey: studyKeys.lists, queryFn: studyApi.lists, staleTime: 30_000 });
}

export function useReviewCard() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, grade }: { id: number; grade: ReviewGrade }) => studyApi.review(id, grade),
    onSuccess: (res) => {
      setStreak(qc, res.activity);
      void invalidateStudy(qc);
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
}

export function useSyncCards() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (listId?: number) => studyApi.sync(listId),
    onSuccess: (res) => {
      toast.success(
        res.created > 0
          ? `${res.created} ta yangi karta qo'shildi`
          : "Yangi so'z yo'q — hammasi qo'shilgan",
      );
      void qc.invalidateQueries({ queryKey: STUDY_KEY });
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
}

export function useStartQuiz() {
  return useMutation({ mutationFn: studyApi.startQuiz });
}

export function useAnswerQuiz(attemptId: number) {
  return useMutation({
    mutationFn: (dto: QuizAnswerDto) => studyApi.answer(attemptId, dto),
    onError: (e) => toast.error(getErrorMessage(e)),
  });
}

export function useSubmitQuiz(attemptId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { answers: QuizAnswerDto[]; durationMs?: number }) =>
      studyApi.submit(attemptId, body),
    onSuccess: (res) => {
      setStreak(qc, res.activity);
      void invalidateStudy(qc);
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
}

export function useQuizAttempts(page: number) {
  return useQuery({
    queryKey: studyKeys.attempts(page),
    queryFn: () => studyApi.attempts(page),
    placeholderData: keepPreviousData,
  });
}

export function useProgress() {
  return useQuery({ queryKey: studyKeys.progress, queryFn: studyApi.progress });
}

export function useUpdateGoal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: studyApi.updateGoal,
    onSuccess: (summary) => {
      setStreak(qc, summary);
      toast.success('Kunlik maqsad saqlandi');
      void qc.invalidateQueries({ queryKey: studyKeys.progress });
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
}
