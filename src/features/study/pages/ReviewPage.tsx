import { ArrowLeft, BookmarkPlus, CalendarCheck } from 'lucide-react';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { buttonVariants, Card, EmptyState, ErrorState, PageLoader } from '@/components/ui';
import { useCardsSummary, useStudyQueue } from '../api';
import { ReviewSession } from '../components/ReviewSession';

const SESSION_SIZE = 20;

/** /study/review?listId= — flashcard sessiyasi (SM-2). */
export default function ReviewPage() {
  const [params] = useSearchParams();
  const listIdRaw = Number(params.get('listId'));
  const listId = Number.isInteger(listIdRaw) && listIdRaw > 0 ? listIdRaw : undefined;
  const [round, setRound] = useState(0);

  const queue = useStudyQueue(listId, { limit: SESSION_SIZE, session: round });
  const summary = useCardsSummary();
  const backTo = listId ? `/study?listId=${listId}` : '/study';

  let body;
  if (queue.isLoading) {
    body = <PageLoader label="Kartalar tayyorlanmoqda…" />;
  } else if (queue.isError || !queue.data) {
    body = (
      <Card>
        <ErrorState error={queue.error} onRetry={() => void queue.refetch()} />
      </Card>
    );
  } else if (queue.data.cards.length === 0) {
    const q = queue.data;
    const noCards = (summary.data?.total ?? 0) === 0 && q.newTotal === 0 && q.dueCount === 0;
    body = (
      <Card>
        {noCards ? (
          <EmptyState
            icon={BookmarkPlus}
            title="Avval so'zlarni saqlang"
            description={
              listId
                ? "Bu ro'yxatda hali so'z yo'q. So'z sahifasidagi yulduzcha orqali so'z qo'shing."
                : "Takrorlash uchun kartalar yo'q. So'zlarni qidiring va yulduzcha bilan saqlang — ular avtomatik kartaga aylanadi."
            }
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <Link to="/" className={buttonVariants()}>
                  So'z qidirish
                </Link>
                <Link to="/lists" className={buttonVariants({ variant: 'outline' })}>
                  Ro'yxatlarim
                </Link>
              </div>
            }
          />
        ) : (
          <EmptyState
            icon={CalendarCheck}
            title="Bugun uchun hammasi takrorlandi"
            description={
              q.newTotal > 0
                ? `Bugungi yangi kartalar limiti tugadi (yana ${q.newTotal} ta yangi karta ertaga). Bilimni test bilan mustahkamlang.`
                : 'Muddati kelgan karta qolmadi. Ertaga qaytib keling yoki test topshiring.'
            }
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <Link to="/study/quiz" className={buttonVariants()}>
                  Test topshirish
                </Link>
                <Link to="/progress" className={buttonVariants({ variant: 'outline' })}>
                  Natijalarim
                </Link>
              </div>
            }
          />
        )}
      </Card>
    );
  } else {
    const q = queue.data;
    const hasMore = q.dueCount + q.newCount > q.cards.length;
    body = (
      <ReviewSession
        key={round}
        initialCards={q.cards}
        hasMore={hasMore}
        backTo={backTo}
        onContinue={() => setRound((r) => r + 1)}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <Link
          to={backTo}
          className="inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          O'rganish
        </Link>
        <h1 className="text-sm font-medium text-muted-foreground">Takrorlash</h1>
      </div>
      {body}
    </div>
  );
}
