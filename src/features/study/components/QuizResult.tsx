import { CheckCircle2, Flame, RotateCcw, Settings2, Sparkles, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button, Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import { cn } from '@/lib/cn';
import type { QuizSubmitResult } from '../types';
import { percent } from '../utils';

/** Test natijasi: ball, XP, streak va xatolar ro'yxati */
export function QuizResult({
  result,
  onRetry,
  onNew,
  retrying,
}: {
  result: QuizSubmitResult;
  onRetry: () => void;
  onNew: () => void;
  retrying: boolean;
}) {
  const score = percent(result.correct, result.total);
  const mistakes = result.results.filter((r) => !r.correct);
  const verdict =
    score === 100
      ? 'Mukammal natija!'
      : score >= 80
        ? 'Ajoyib!'
        : score >= 50
          ? 'Yaxshi, yana mashq qiling'
          : "So'zlarni takrorlab, qayta urinib ko'ring";

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
      <Card className="p-6 text-center sm:p-8">
        <div
          className={cn(
            'mx-auto flex size-28 flex-col items-center justify-center rounded-full border-8',
            score >= 80
              ? 'border-success/60'
              : score >= 50
                ? 'border-warning/60'
                : 'border-destructive/50',
          )}
          role="img"
          aria-label={`Natija: ${result.correct} / ${result.total}`}
        >
          <span className="text-3xl font-semibold tabular-nums">{score}%</span>
        </div>
        <h2 className="mt-4 text-xl font-semibold">{verdict}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {result.total} ta savoldan {result.correct} tasi to'g'ri
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm">
          <span className="inline-flex items-center gap-1.5 font-semibold text-primary">
            <Sparkles className="size-4" aria-hidden />+{result.xpEarned} XP
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-warning">
            <Flame className="size-4" aria-hidden />
            {result.activity.currentStreak} kunlik streak
          </span>
          <span className="inline-flex items-center gap-1.5 text-muted-foreground">
            {result.activity.todayXp >= result.activity.dailyGoalXp && (
              <CheckCircle2 className="size-4 text-success" aria-hidden />
            )}
            Bugun {result.activity.todayXp}/{result.activity.dailyGoalXp} XP
          </span>
        </div>

        <div className="mt-8 flex flex-col-reverse justify-center gap-2 sm:flex-row">
          <Button variant="outline" onClick={onNew}>
            <Settings2 />
            Yangi test
          </Button>
          <Button onClick={onRetry} loading={retrying} autoFocus>
            <RotateCcw />
            Yana bir bor
          </Button>
        </div>
      </Card>

      {mistakes.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Xatolar ({mistakes.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
              {mistakes.map((m) => (
                <li key={m.index} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                  <XCircle className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden />
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="line-clamp-2 text-muted-foreground">{m.prompt}</p>
                    <p className="mt-1">
                      Sizning javobingiz:{' '}
                      {m.given ? (
                        <span className="text-destructive line-through">{m.given}</span>
                      ) : (
                        <span className="italic text-muted-foreground">javob berilmagan</span>
                      )}
                    </p>
                    <p className="mt-0.5">
                      To'g'ri:{' '}
                      <Link
                        to={`/words/${m.expected.wordId}`}
                        className="headword font-semibold text-primary underline-offset-4 hover:underline"
                      >
                        {m.expected.word}
                      </Link>{' '}
                      <span className="text-muted-foreground">— {m.expected.meaning}</span>
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ) : (
        <Card className="flex items-center gap-3 p-4 text-sm text-success">
          <CheckCircle2 className="size-5" aria-hidden />
          Birorta ham xato yo'q!
        </Card>
      )}
    </div>
  );
}
