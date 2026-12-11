import { Check, Tags } from 'lucide-react';
import { useState } from 'react';
import { meaningPropertyHooks } from '@/api/resources';
import type { ID, Property, WordDetail } from '@/api/types';
import { Badge, Button, EmptyState, ErrorState, Modal, Skeleton, Spinner } from '@/components/ui';
import { useAuth } from '@/features/auth/useAuth';
import { cn } from '@/lib/cn';
import { useAllowedProperties } from '../../hooks';

type WordMeaning = WordDetail['meanings'][number];

/**
 * Ma'no xususiyatlarini tanlash. Faqat so'z turkumiga biriktirilgan kategoriyalar
 * ko'rsatiladi; "bittasini tanlash" (mutually exclusive) kategoriyada boshqa
 * xususiyat tanlansa — eskisi almashtiriladi.
 */
export function PropertyPickerModal({
  open,
  onClose,
  meaning,
  meaningIndex,
  partOfSpeechId,
  partOfSpeechTitle,
}: {
  open: boolean;
  onClose: () => void;
  meaning: WordMeaning | undefined;
  meaningIndex: number;
  partOfSpeechId: ID;
  partOfSpeechTitle: string;
}) {
  const { hasPermission } = useAuth();
  const canAdd = hasPermission('meaning-properties:create');
  const canRemove = hasPermission('meaning-properties:delete');
  const allowed = useAllowedProperties(partOfSpeechId, open);
  const create = meaningPropertyHooks.useCreate({ successMessage: false });
  const remove = meaningPropertyHooks.useRemove({ successMessage: false });
  const [pending, setPending] = useState<ID | null>(null);

  const selected = new Set(meaning?.properties.map((p) => p.property.id) ?? []);

  const toggle = async (property: Property, siblings: Property[], exclusive: boolean) => {
    if (!meaning || pending !== null) return;
    const mid = meaning.id;
    setPending(property.id);
    try {
      if (selected.has(property.id)) {
        await remove.mutateAsync(`${mid}/${property.id}`);
      } else {
        if (exclusive) {
          const current = siblings.find((s) => selected.has(s.id));
          if (current) await remove.mutateAsync(`${mid}/${current.id}`);
        }
        await create.mutateAsync({ meaningId: mid, propertyId: property.id });
      }
    } catch {
      // xato toast'i hook ichida ko'rsatiladi
    } finally {
      setPending(null);
    }
  };

  const title = meaning?.shortValue || meaning?.value;

  let body;
  if (allowed.isLoading) {
    body = (
      <div className="space-y-5 py-2">
        {Array.from({ length: 2 }, (_, i) => (
          <div key={i} className="space-y-2.5">
            <Skeleton className="h-4 w-32" />
            <div className="flex gap-2">
              <Skeleton className="h-8 w-20 rounded-full" />
              <Skeleton className="h-8 w-24 rounded-full" />
              <Skeleton className="h-8 w-16 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    );
  } else if (allowed.error) {
    body = <ErrorState error={allowed.error} onRetry={allowed.refetch} />;
  } else if (allowed.groups.length === 0) {
    body = (
      <EmptyState
        icon={Tags}
        title="Xususiyatlar yo'q"
        description={`«${partOfSpeechTitle}» turkumiga xususiyat kategoriyalari biriktirilmagan`}
      />
    );
  } else {
    body = (
      <div className="flex flex-col gap-6 py-1">
        {allowed.groups.map(({ category, properties }) => {
          const exclusive = category.isMutuallyExclusive;
          const hasSelected = properties.some((p) => selected.has(p.id));
          return (
            <fieldset key={category.id} className="flex flex-col gap-2.5">
              <legend className="mb-2.5 flex flex-wrap items-center gap-2 text-sm font-medium">
                {category.title}
                {exclusive && (
                  <Badge variant="outline" className="font-normal">
                    bittasini tanlang
                  </Badge>
                )}
              </legend>
              {category.description && (
                <p className="-mt-1 text-xs text-muted-foreground">{category.description}</p>
              )}
              {properties.length === 0 ? (
                <p className="text-sm italic text-muted-foreground">
                  Bu kategoriyada xususiyatlar yo&apos;q
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {properties.map((p) => {
                    const isOn = selected.has(p.id);
                    // Almashtirish (exclusive) uchun ham qo'shish, ham o'chirish ruxsati kerak
                    const permitted = isOn
                      ? canRemove
                      : canAdd && (!exclusive || !hasSelected || canRemove);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        role={exclusive ? 'radio' : 'checkbox'}
                        aria-checked={isOn}
                        disabled={!permitted || pending !== null}
                        title={p.description ?? undefined}
                        onClick={() => void toggle(p, properties, exclusive)}
                        className={cn(
                          'inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-60',
                          isOn
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border bg-surface hover:border-primary/50 hover:bg-primary-soft',
                        )}
                      >
                        {pending === p.id ? (
                          <Spinner className="size-3.5" />
                        ) : (
                          isOn && <Check className="size-3.5" />
                        )}
                        {p.value}
                      </button>
                    );
                  })}
                </div>
              )}
            </fieldset>
          );
        })}
      </div>
    );
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title="Xususiyatlar"
      description={
        meaning ? (
          <>
            {meaningIndex + 1}-ma&apos;no: <span className="text-foreground">{title}</span>
          </>
        ) : undefined
      }
      footer={<Button onClick={onClose}>Tayyor</Button>}
    >
      {body}
    </Modal>
  );
}
