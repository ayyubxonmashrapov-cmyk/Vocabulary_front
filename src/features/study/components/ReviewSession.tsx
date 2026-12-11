import { CheckCircle2, Flame, Keyboard, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Button, buttonVariants, Card, SpeakButton } from '@/components/ui';
import { cn } from '@/lib/cn';
import { speechLang } from '@/lib/speech';
import { useReviewCard } from '../api';
import type { ActivitySummary, QueueCard, ReviewGrade } from '../types';
import { REVIEW_GRADES } from '../types';
import { CARD_STATE_LABELS, cefrLabel, formatInterval, GRADE_META, isTypingTarget } from '../utils';
import { AudioButton } from './AudioButton';
import { ProgressBar } from './ProgressBar';

/** "Qayta" bosilgan karta shu sessiya oxirida yana ko'rsatiladi (SM-2: rep=0 → keyingi muvaffaqiyat 1 kun) */
function requeued(card: QueueCard): QueueCard {
  const day = { intervalDays: 1, dueAt: card.dueAt };
  return {
    ...card,
    state: 'learning',
    intervalDays: 0,
    preview: { again: { intervalDays: 0, dueAt: card.dueAt }, hard: day, good: day, easy: day },
  };
}

/**
 * Bitta takrorlash sessiyasi. Kartalar boshlang'ich holatda olinadi va sessiya davomida
 * mahalliy saqlanadi (fondagi so'rovlar ta'sir qilmaydi).
 * Klaviatura: Space/Enter — aylantirish, 1–4 — baholash.
 */
export function ReviewSession({
  initialCards,
  hasMore,
  backTo,
  onContinue,
}: {
  initialCards: QueueCard[];
  /** Sessiyadan keyin yana kartalar qolganmi (server navbati limitdan katta) */
  hasMore: boolean;
  backTo: string;
  onContinue: () => void;
}) {
  const [queue, setQueue] = useState(initialCards);
  const [pos, setPos] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [counts, setCounts] = useState<Record<ReviewGrade, number>>({
    again: 0,
    hard: 0,
    good: 0,
    easy: 0,
  });
  const [activity, setActivity] = useState<ActivitySummary | null>(null);
  const review = useReviewCard();
  const flipRef = useRef<HTMLButtonElement>(null);

  const uniqueTotal = initialCards.length;
  const card = queue[pos] as QueueCard | undefined;
  const done = !card;
  const reviewed = counts.again + counts.hard + counts.good + counts.easy;
  /** Karta navbatda qayta uchramasa (oxirgi bahosi "Qayta" emas) tugagan hisoblanadi */
  const pendingIds = new Set(queue.slice(pos).map((c) => c.id));
  const finished = new Set(
    queue
      .slice(0, pos)
      .map((c) => c.id)
      .filter((id) => !pendingIds.has(id)),
  ).size;

  const grade = useCallback(
    (g: ReviewGrade) => {
      if (!card || !flipped || review.isPending) return;
      review.mutate(
        { id: card.id, grade: g },
        {
          onSuccess: (res) => {
            setActivity(res.activity);
            setCounts((c) => ({ ...c, [g]: c[g] + 1 }));
            if (g === 'again') setQueue((q) => [...q, requeued(card)]);
            setPos((p) => p + 1);
            setFlipped(false);
          },
        },
      );
    },
    [card, flipped, review],
  );

  useEffect(() => {
    if (done) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || isTypingTarget(e.target)) return;
      if (!flipped && (e.key === ' ' || e.key === 'Enter')) {
        // fokus boshqa tugmada bo'lsa (masalan "Tinglash") — o'sha tugma ishlasin
        if (e.target instanceof HTMLButtonElement && e.target !== flipRef.current) return;
        e.preventDefault();
        setFlipped(true);
        return;
      }
      if (flipped) {
        const g = REVIEW_GRADES.find((x) => GRADE_META[x].key === e.key);
        if (g) {
          e.preventDefault();
          grade(g);
        } else if (e.key === ' ' && !(e.target instanceof HTMLButtonElement)) {
          e.preventDefault();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [done, flipped, grade]);

  useEffect(() => {
    if (!flipped) flipRef.current?.focus({ preventScroll: true });
  }, [flipped, pos]);

  if (done) {
    return (
      <SessionSummary
        reviewed={reviewed}
        unique={uniqueTotal}
        counts={counts}
        activity={activity}
        hasMore={hasMore}
        backTo={backTo}
        onContinue={onContinue}
      />
    );
  }

  const lang = speechLang(card.word.sourceLanguageCode);
  const repeat = pos >= uniqueTotal;

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
      <div className="flex items-center gap-3">
        <ProgressBar value={finished} max={uniqueTotal} label="Sessiya jarayoni" />
        <span className="shrink-0 text-sm tabular-nums text-muted-foreground">
          {Math.min(finished + 1, uniqueTotal)} / {uniqueTotal}
        </span>
      </div>

      <Card className="flex min-h-[360px] flex-col overflow-hidden sm:min-h-[400px]">
        <div className="flex flex-wrap items-center gap-2 border-b border-border px-5 py-3 text-xs">
          <Badge variant={card.state === 'new' ? 'primary' : 'default'}>
            {CARD_STATE_LABELS[card.state]}
          </Badge>
          {repeat && <Badge variant="warning">Qayta ko'rish</Badge>}
          <span className="ml-auto text-muted-foreground">{card.word.partOfSpeech.title}</span>
          {card.meaning.cefrLevel && (
            <Badge variant="outline">{cefrLabel(card.meaning.cefrLevel)}</Badge>
          )}
        </div>

        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-5 py-8 text-center">
          <div className="flex items-center gap-2">
            <h2 className="headword break-words text-4xl font-semibold sm:text-5xl">
              {card.word.value}
            </h2>
            <SpeakButton text={card.word.value} lang={lang} />
          </div>
          {card.word.pronunciations.length > 0 && (
            <ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              {card.word.pronunciations.slice(0, 2).map((p, i) => (
                <li key={i} className="inline-flex items-center gap-1.5">
                  <span className="text-xs font-medium uppercase">{p.category.title}</span>
                  <span className="font-mono">{p.value}</span>
                  {p.audio ? (
                    <AudioButton src={p.audio} label={`${card.word.value} (${p.category.title})`} />
                  ) : (
                    <SpeakButton
                      text={card.word.value}
                      lang={speechLang(card.word.sourceLanguageCode, p.category.title)}
                      label={`${card.word.value} (${p.category.title})`}
                      className="size-7"
                    />
                  )}
                </li>
              ))}
            </ul>
          )}

          {flipped ? (
            <div className="mt-4 w-full max-w-lg animate-fade-in border-t border-border pt-5 text-left">
              {card.meaning.shortValue && (
                <p className="text-xl font-semibold text-primary">{card.meaning.shortValue}</p>
              )}
              <p className={cn('text-foreground', card.meaning.shortValue && 'mt-1 text-sm')}>
                {card.meaning.value}
              </p>
              {card.meaning.examples.length > 0 && (
                <ul className="mt-4 space-y-2">
                  {card.meaning.examples.map((ex, i) => (
                    <li key={i} className="rounded-lg bg-surface-2 px-3 py-2 text-sm">
                      <p className="italic">{ex.value}</p>
                      {ex.usage && <p className="mt-0.5 text-muted-foreground">{ex.usage}</p>}
                    </li>
                  ))}
                </ul>
              )}
              <Link
                to={`/words/${card.word.id}`}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-block text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                So'z sahifasini ochish
              </Link>
            </div>
          ) : (
            <Button
              ref={flipRef}
              size="lg"
              variant="outline"
              className="mt-6"
              onClick={() => setFlipped(true)}
            >
              Javobni ko'rsatish
              <kbd className="rounded border border-border bg-muted px-1.5 text-xs font-normal">
                Space
              </kbd>
            </Button>
          )}
        </div>

        {flipped && (
          <div
            className="grid grid-cols-2 gap-2 border-t border-border p-3 sm:grid-cols-4 sm:p-4"
            role="group"
            aria-label="Qanchalik yaxshi esladingiz?"
          >
            {REVIEW_GRADES.map((g) => {
              const meta = GRADE_META[g];
              return (
                <button
                  key={g}
                  type="button"
                  disabled={review.isPending}
                  onClick={() => grade(g)}
                  title={`${meta.hint} (${meta.key})`}
                  aria-keyshortcuts={meta.key}
                  className={cn(
                    'flex flex-col items-center gap-0.5 rounded-lg border px-3 py-2.5 text-sm font-semibold transition-colors',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60',
                    meta.className,
                  )}
                >
                  <span>
                    {meta.label}{' '}
                    <span className="hidden text-xs font-normal opacity-70 sm:inline">
                      ({meta.key})
                    </span>
                  </span>
                  <span className="text-xs font-normal opacity-80">
                    {formatInterval(card.preview[g].intervalDays)}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </Card>

      <p className="hidden items-center justify-center gap-1.5 text-xs text-muted-foreground sm:flex">
        <Keyboard className="size-3.5" aria-hidden />
        Space — aylantirish · 1 Qayta · 2 Qiyin · 3 Yaxshi · 4 Oson
      </p>
    </div>
  );
}

function SessionSummary({
  reviewed,
  unique,
  counts,
  activity,
  hasMore,
  backTo,
  onContinue,
}: {
  reviewed: number;
  unique: number;
  counts: Record<ReviewGrade, number>;
  activity: ActivitySummary | null;
  hasMore: boolean;
  backTo: string;
  onContinue: () => void;
}) {
  const xp = reviewed * 2;
  return (
    <Card className="mx-auto w-full max-w-xl p-6 text-center sm:p-8">
      <span className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-success-soft text-success">
        <Trophy className="size-7" aria-hidden />
      </span>
      <h2 className="text-xl font-semibold">Sessiya yakunlandi!</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {unique} ta karta, {reviewed} ta baholash · +{xp} XP
      </p>

      <dl className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {REVIEW_GRADES.map((g) => (
          <div key={g} className={cn('rounded-lg border px-3 py-2', GRADE_META[g].tone)}>
            <dt className="text-xs font-medium">{GRADE_META[g].label}</dt>
            <dd className="text-lg font-semibold tabular-nums">{counts[g]}</dd>
          </div>
        ))}
      </dl>

      {activity && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-sm">
          <span className="inline-flex items-center gap-1.5 font-medium text-warning">
            <Flame className="size-4" aria-hidden /> {activity.currentStreak} kunlik streak
          </span>
          <span className="inline-flex items-center gap-1.5 text-muted-foreground">
            {activity.todayXp >= activity.dailyGoalXp ? (
              <CheckCircle2 className="size-4 text-success" aria-hidden />
            ) : (
              <Sparkles className="size-4" aria-hidden />
            )}
            Bugun {activity.todayXp}/{activity.dailyGoalXp} XP
          </span>
        </div>
      )}

      <div className="mt-8 flex flex-col-reverse justify-center gap-2 sm:flex-row">
        <Link to={backTo} className={buttonVariants({ variant: 'outline' })}>
          O'rganish sahifasi
        </Link>
        {hasMore ? (
          <Button onClick={onContinue} autoFocus>
            <RotateCcw />
            Davom etish
          </Button>
        ) : (
          <Link to="/study/quiz" className={buttonVariants()}>
            Test topshirish
          </Link>
        )}
      </div>
    </Card>
  );
}
