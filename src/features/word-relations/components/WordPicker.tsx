import { Check, SearchX } from 'lucide-react';
import { useState } from 'react';
import { wordHooks } from '@/api/resources';
import type { WordListItem } from '@/api/types';
import { Button, SearchInput, Spinner } from '@/components/ui';
import { cn } from '@/lib/cn';
import { PICKER_LIMIT } from '../constants';

/**
 * Debounce qilingan so'z qidiruvi (`GET /words?search=&dictionaryId=&limit=10`) va tanlash.
 * Tanlangan so'z ko'rsatiladi, "O'zgartirish" bilan qayta qidirish mumkin.
 */
export function WordPicker({
  dictionaryId,
  excludeId,
  selected,
  onSelect,
  isLinked,
  invalid,
}: {
  dictionaryId?: number;
  /** Joriy so'z — natijalardan chiqariladi */
  excludeId: number;
  selected: WordListItem | null;
  onSelect: (word: WordListItem | null) => void;
  /** Shu tur bilan allaqachon bog'langan so'zlar (tanlab bo'lmaydi) */
  isLinked?: (wordId: number) => boolean;
  invalid?: boolean;
}) {
  const [search, setSearch] = useState('');
  const term = search.trim();
  const list = wordHooks.useList(
    { search: term, dictionaryId, page: 1, limit: PICKER_LIMIT },
    { enabled: term.length > 0 && !selected },
  );
  const results = (list.data?.items ?? []).filter((w) => w.id !== excludeId);

  if (selected) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-lg border border-primary/40 bg-primary-soft px-3 py-2.5">
        <div className="min-w-0">
          <p className="flex items-baseline gap-2">
            <span className="headword truncate text-lg leading-tight">{selected.value}</span>
            <span className="shrink-0 font-serif text-xs italic text-primary">
              {selected.partOfSpeech.title}
            </span>
          </p>
          {selected.firstMeaning && (
            <p className="truncate text-xs text-muted-foreground">
              {selected.firstMeaning.shortValue ?? selected.firstMeaning.value}
            </p>
          )}
        </div>
        <Button type="button" variant="ghost" size="sm" onClick={() => onSelect(null)}>
          O&apos;zgartirish
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <SearchInput
        value={search}
        onChange={setSearch}
        delay={300}
        placeholder="So'zni qidiring…"
        aria-label="Bog'lanadigan so'zni qidirish"
        className={cn(invalid && '[&_input]:border-destructive')}
        autoFocus
      />
      {term.length > 0 && (
        <div className="max-h-64 overflow-y-auto rounded-lg border border-border">
          {list.isLoading ? (
            <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
              <Spinner className="size-4" />
              Qidirilmoqda…
            </div>
          ) : list.isError ? (
            <p className="px-3 py-6 text-center text-sm text-destructive">
              Qidiruvda xatolik yuz berdi
            </p>
          ) : results.length === 0 ? (
            <p className="flex flex-col items-center gap-1 px-3 py-6 text-center text-sm text-muted-foreground">
              <SearchX className="size-5" />
              Hech narsa topilmadi
            </p>
          ) : (
            <ul role="listbox" aria-label="Topilgan so'zlar" className="divide-y divide-border">
              {results.map((w) => {
                const linked = isLinked?.(w.id) ?? false;
                return (
                  <li key={w.id} role="option" aria-selected={false} aria-disabled={linked}>
                    <button
                      type="button"
                      disabled={linked}
                      onClick={() => onSelect(w)}
                      className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-transparent"
                    >
                      <span className="min-w-0">
                        <span className="flex items-baseline gap-2">
                          <span className="headword truncate text-base">{w.value}</span>
                          <span className="shrink-0 font-serif text-xs italic text-muted-foreground">
                            {w.partOfSpeech.title}
                          </span>
                        </span>
                        {w.firstMeaning && (
                          <span className="block truncate text-xs text-muted-foreground">
                            {w.firstMeaning.shortValue ?? w.firstMeaning.value}
                          </span>
                        )}
                      </span>
                      {linked && (
                        <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                          <Check className="size-3.5" />
                          Bog&apos;langan
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {list.isFetching && !list.isLoading && (
            <div className="h-0.5 animate-pulse bg-primary/40" aria-hidden />
          )}
        </div>
      )}
    </div>
  );
}
