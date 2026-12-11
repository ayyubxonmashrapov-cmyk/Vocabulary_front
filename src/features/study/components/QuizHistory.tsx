import { History } from 'lucide-react';
import { useState } from 'react';
import {
  Badge,
  Card,
  CardHeader,
  CardTitle,
  EmptyState,
  ErrorState,
  Pagination,
  Skeleton,
  Table,
  TBody,
  TD,
  TH,
  THead,
  TR,
} from '@/components/ui';
import { formatDateTime } from '@/lib/format';
import { useQuizAttempts } from '../api';
import { formatDuration, MODE_LABELS, percent, SOURCE_LABELS } from '../utils';

/** Yakunlangan testlar tarixi */
export function QuizHistory() {
  const [page, setPage] = useState(1);
  const q = useQuizAttempts(page);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Testlar tarixi</CardTitle>
      </CardHeader>
      {q.isLoading ? (
        <div className="space-y-2 px-5 pb-5 sm:px-6">
          <Skeleton className="h-10" />
          <Skeleton className="h-10" />
          <Skeleton className="h-10" />
        </div>
      ) : q.isError ? (
        <ErrorState error={q.error} onRetry={() => void q.refetch()} />
      ) : !q.data?.items.length ? (
        <EmptyState
          icon={History}
          title="Hali test topshirilmagan"
          description="Birinchi testingiz natijasi shu yerda ko'rinadi"
          className="py-8"
        />
      ) : (
        <>
          <div className="overflow-x-auto">
            <Table>
              <THead>
                <TR>
                  <TH>Sana</TH>
                  <TH>Turi</TH>
                  <TH className="hidden sm:table-cell">Manba</TH>
                  <TH className="text-right">Natija</TH>
                  <TH className="hidden text-right sm:table-cell">XP</TH>
                  <TH className="hidden text-right md:table-cell">Vaqt</TH>
                </TR>
              </THead>
              <TBody>
                {q.data.items.map((a) => {
                  const p = percent(a.correct, a.total);
                  return (
                    <TR key={a.id}>
                      <TD className="whitespace-nowrap text-muted-foreground">
                        {formatDateTime(a.completedAt)}
                      </TD>
                      <TD>{MODE_LABELS[a.mode]}</TD>
                      <TD className="hidden sm:table-cell">{SOURCE_LABELS[a.source]}</TD>
                      <TD className="text-right">
                        <Badge variant={p >= 80 ? 'success' : p >= 50 ? 'warning' : 'destructive'}>
                          {a.correct}/{a.total}
                        </Badge>
                      </TD>
                      <TD className="hidden text-right tabular-nums sm:table-cell">
                        +{a.xpEarned}
                      </TD>
                      <TD className="hidden text-right tabular-nums text-muted-foreground md:table-cell">
                        {formatDuration(a.durationMs)}
                      </TD>
                    </TR>
                  );
                })}
              </TBody>
            </Table>
          </div>
          <div className="px-5 py-3 sm:px-6">
            <Pagination meta={q.data.meta} onPageChange={setPage} />
          </div>
        </>
      )}
    </Card>
  );
}
