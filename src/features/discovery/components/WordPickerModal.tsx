import { Check, Search } from 'lucide-react';
import { useState } from 'react';
import { Button, FormField, Input, Modal, Spinner } from '@/components/ui';
import { cn } from '@/lib/cn';
import { useDebounce } from '@/lib/useDebounce';
import { useSetWordOfTheDay, useSuggest } from '../api';
import type { SuggestItem } from '../types';
import { formatDay, tashkentToday } from '../utils';
import { Highlight, PosBadge } from './Bits';

/**
 * Admin: "Kun so'zini almashtirish" — sana + so'z tanlash (PUT /word-of-the-day/:date).
 * Ota komponent `open` bo'lganda mount qiladi (holat har ochilishda yangidan boshlanadi).
 */
export function WordPickerModal({
  onClose,
  initialDate,
}: {
  onClose: () => void;
  initialDate?: string;
}) {
  const [date, setDate] = useState(initialDate ?? tashkentToday());
  const [text, setText] = useState('');
  const [selected, setSelected] = useState<SuggestItem | null>(null);
  const debounced = useDebounce(text.trim(), 250);
  const suggest = useSuggest(debounced, undefined, true);
  const save = useSetWordOfTheDay();
  const items = debounced ? (suggest.data?.items ?? []) : [];
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(date);

  const submit = () => {
    if (!selected || !validDate) return;
    save.mutate({ date, wordId: selected.id }, { onSuccess: onClose });
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Kun so'zini almashtirish"
      description="Tanlangan sana uchun kun so'zi qo'lda belgilanadi (avtomatik tanlov o'rniga)."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Bekor qilish
          </Button>
          <Button onClick={submit} disabled={!selected || !validDate} loading={save.isPending}>
            Saqlash
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <FormField
          label="Sana"
          required
          hint={validDate ? formatDay(date) : undefined}
          error={validDate ? undefined : 'Sanani tanlang'}
        >
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </FormField>

        <FormField label="So'z" required hint="Faol lug'atlardagi so'zlar">
          <Input
            type="search"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="So'z qidirish…"
            leftIcon={<Search />}
            autoFocus
          />
        </FormField>

        <div className="min-h-40 rounded-lg border border-border">
          {!debounced ? (
            <p className="px-4 py-6 text-center text-sm text-muted-foreground">
              So&apos;zni yozing — takliflar shu yerda chiqadi
            </p>
          ) : suggest.isLoading ? (
            <div className="flex justify-center py-8">
              <Spinner />
            </div>
          ) : items.length === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-muted-foreground">
              Hech narsa topilmadi
            </p>
          ) : (
            <ul className="max-h-64 overflow-y-auto p-1.5" aria-label="Takliflar">
              {items.map((w) => {
                const isSel = selected?.id === w.id;
                return (
                  <li key={w.id}>
                    <button
                      type="button"
                      aria-pressed={isSel}
                      onClick={() => setSelected(w)}
                      className={cn(
                        'flex w-full items-center gap-3 rounded-md px-2.5 py-2 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40',
                        isSel ? 'bg-primary-soft' : 'hover:bg-muted/60',
                      )}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-baseline gap-x-2">
                          <span className="headword text-base">
                            <Highlight text={w.value} query={debounced} />
                          </span>
                          <PosBadge title={w.partOfSpeech.title} className="px-1.5 py-0 text-xs" />
                        </span>
                        {w.firstMeaning ? (
                          <span className="block truncate text-xs text-muted-foreground">
                            {w.firstMeaning.shortValue ?? w.firstMeaning.value}
                          </span>
                        ) : (
                          <span className="block text-xs italic text-warning">
                            Ma&apos;nosi yo&apos;q
                          </span>
                        )}
                      </span>
                      {isSel && <Check className="size-4 shrink-0 text-primary" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </Modal>
  );
}
