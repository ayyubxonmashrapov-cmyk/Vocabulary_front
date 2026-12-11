import { ArrowRight, Check, CheckCircle2, X, XCircle } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Badge, Button, Card, Input } from '@/components/ui';
import { cn } from '@/lib/cn';
import { useAnswerQuiz, useSubmitQuiz } from '../api';
import type { QuizQuestionResult, QuizStart, QuizSubmitResult } from '../types';
import { cefrLabel, isTypingTarget, QUESTION_TYPE_LABELS } from '../utils';
import { ProgressBar } from './ProgressBar';

/**
 * Savollar oqimi: javob serverga yuboriladi (POST /answer) va darhol natija ko'rsatiladi,
 * oxirida POST /submit (XP, streak). Klaviatura: 1–4 variant, Enter — keyingi.
 */
export function QuizPlay({
  quiz,
  onFinish,
  onQuit,
}: {
  quiz: QuizStart;
  onFinish: (r: QuizSubmitResult) => void;
  onQuit: () => void;
}) {
  const [idx, setIdx] = useState(0);
  const [results, setResults] = useState<Record<number, QuizQuestionResult>>({});
  const [text, setText] = useState('');
  const startedAt = useRef(Date.now());
  const inputRef = useRef<HTMLInputElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const answer = useAnswerQuiz(quiz.attemptId);
  const submit = useSubmitQuiz(quiz.attemptId);

  const q = quiz.questions[idx];
  const result = results[q.index] as QuizQuestionResult | undefined;
  const isLast = idx === quiz.questions.length - 1;
  const answeredCount = Object.keys(results).length;
  const correctCount = Object.values(results).filter((r) => r.correct).length;

  const send = useCallback(
    (dto: { optionId?: number; text?: string }) => {
      if (result || answer.isPending) return;
      answer.mutate(
        { index: q.index, ...dto },
        { onSuccess: (r) => setResults((p) => ({ ...p, [r.index]: r })) },
      );
    },
    [answer, q.index, result],
  );

  const next = useCallback(() => {
    if (!result) return;
    if (!isLast) {
      setIdx((i) => i + 1);
      setText('');
      return;
    }
    if (submit.isPending) return;
    submit.mutate(
      { answers: [], durationMs: Date.now() - startedAt.current },
      { onSuccess: onFinish },
    );
  }, [isLast, onFinish, result, submit]);

  // Klaviatura: 1–4 variantlar, Enter — keyingi savol
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (result && e.key === 'Enter') {
        if (e.target instanceof HTMLButtonElement && e.target !== nextRef.current) return;
        e.preventDefault();
        next();
        return;
      }
      if (!result && q.options && !isTypingTarget(e.target)) {
        const n = Number(e.key);
        if (n >= 1 && n <= q.options.length) {
          e.preventDefault();
          send({ optionId: q.options[n - 1].id });
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, q.options, result, send]);

  useEffect(() => {
    if (result) nextRef.current?.focus({ preventScroll: true });
    else if (q.type === 'typing') inputRef.current?.focus({ preventScroll: true });
  }, [result, q.type, idx]);

  const onType = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    send({ text });
  };

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
      <div className="flex items-center gap-3">
        <ProgressBar value={answeredCount} max={quiz.total} label="Test jarayoni" />
        <span className="shrink-0 text-sm tabular-nums text-muted-foreground">
          {idx + 1} / {quiz.total}
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-success">
          <Check className="size-4" aria-hidden />
          {correctCount}
        </span>
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-2 border-b border-border px-5 py-3 text-xs">
          <span className="font-medium text-muted-foreground">{QUESTION_TYPE_LABELS[q.type]}</span>
          <span className="ml-auto" />
          {q.hint?.partOfSpeech && <Badge>{q.hint.partOfSpeech}</Badge>}
          {q.hint?.cefrLevel && <Badge variant="outline">{cefrLabel(q.hint.cefrLevel)}</Badge>}
        </div>

        <div className="px-5 py-8 text-center sm:px-8">
          <p
            className={cn(
              'break-words',
              q.type === 'word_to_meaning'
                ? 'headword text-4xl font-semibold sm:text-5xl'
                : 'text-lg font-medium sm:text-xl',
            )}
          >
            {q.prompt}
          </p>
        </div>

        <div className="border-t border-border p-4 sm:p-5">
          {q.options ? (
            <div className="grid gap-2 sm:grid-cols-2" role="group" aria-label="Javob variantlari">
              {q.options.map((o, i) => {
                const chosen = result?.optionId === o.id;
                const right = result && result.correctOptionId === o.id;
                return (
                  <button
                    key={o.id}
                    type="button"
                    disabled={!!result || answer.isPending}
                    onClick={() => send({ optionId: o.id })}
                    aria-keyshortcuts={String(i + 1)}
                    className={cn(
                      'flex min-h-12 items-center gap-3 rounded-lg border px-4 py-2.5 text-left text-sm transition-colors',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      !result && 'border-border hover:border-primary hover:bg-primary-soft',
                      right && 'border-success bg-success-soft text-success',
                      chosen &&
                        !result.correct &&
                        'border-destructive bg-destructive-soft text-destructive',
                      result && !right && !chosen && 'border-border opacity-60',
                    )}
                  >
                    <kbd className="border-current/30 flex size-6 shrink-0 items-center justify-center rounded border text-xs opacity-70">
                      {i + 1}
                    </kbd>
                    <span className="min-w-0 flex-1 break-words">{o.text}</span>
                    {right && <CheckCircle2 className="size-5 shrink-0" aria-label="To'g'ri" />}
                    {chosen && !result.correct && (
                      <XCircle className="size-5 shrink-0" aria-label="Noto'g'ri" />
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <form onSubmit={onType} className="flex flex-col gap-2 sm:flex-row">
              <Input
                ref={inputRef}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="So'zni yozing…"
                aria-label="Javob"
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                maxLength={128}
                disabled={!!result}
                invalid={result ? !result.correct : undefined}
                className="h-12 text-base"
              />
              {!result && (
                <Button type="submit" size="lg" loading={answer.isPending} disabled={!text.trim()}>
                  Tekshirish
                </Button>
              )}
            </form>
          )}

          {result && (
            <div
              role="status"
              className={cn(
                'mt-4 flex flex-col gap-3 rounded-lg px-4 py-3 sm:flex-row sm:items-center',
                result.correct ? 'bg-success-soft' : 'bg-destructive-soft',
              )}
            >
              <div className="min-w-0 flex-1 text-sm">
                <p
                  className={cn(
                    'flex items-center gap-1.5 font-semibold',
                    result.correct ? 'text-success' : 'text-destructive',
                  )}
                >
                  {result.correct ? (
                    <>
                      <CheckCircle2 className="size-4" aria-hidden /> To'g'ri!
                    </>
                  ) : (
                    <>
                      <X className="size-4" aria-hidden /> Noto'g'ri
                    </>
                  )}
                </p>
                <p className="mt-1 text-foreground">
                  <span className="headword font-semibold">{result.expected.word}</span>
                  {' — '}
                  <span className="text-muted-foreground">{result.expected.meaning}</span>
                </p>
              </div>
              <Button ref={nextRef} onClick={next} loading={submit.isPending} className="shrink-0">
                {isLast ? "Natijani ko'rish" : 'Keyingi'}
                <ArrowRight />
              </Button>
            </div>
          )}
        </div>
      </Card>

      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <button
          type="button"
          onClick={onQuit}
          className="rounded underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Testni tark etish
        </button>
        <span className="hidden sm:inline">
          {q.options ? '1–4 — variant tanlash · ' : ''}Enter — keyingi
        </span>
      </div>
    </div>
  );
}
