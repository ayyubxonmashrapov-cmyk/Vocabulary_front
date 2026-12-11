import { Hammer } from 'lucide-react';
import type { ReactNode } from 'react';
import { Card, EmptyState, PageHeader } from '@/components/ui';

/** Vaqtinchalik sahifa ("Tez orada"). Feature agentlar buni haqiqiy sahifa bilan almashtiradi. */
export function ComingSoon({ title, description }: { title: string; description?: ReactNode }) {
  return (
    <>
      <PageHeader title={title} description={description} />
      <Card>
        <EmptyState
          icon={Hammer}
          title="Tez orada"
          description="Bu sahifa ustida ish olib borilmoqda."
        />
      </Card>
    </>
  );
}
