import { ArrowUpRight, Clock, Loader2, Search, X } from 'lucide-react';
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui';
import { useAuth } from '@/features/auth/useAuth';
import { cn } from '@/lib/cn';
import { useDebounce } from '@/lib/useDebounce';
import {
  discoveryApi,
  useHistoryMutation,
  useRecentSearches,
  useRecordSearch,
  useSuggest,
} from './api';
import { Highlight, PosBadge } from './components/Bits';
import { DROPDOWN_RECENT_LIMIT } from './constants';
import type { SearchHistoryItem, SuggestItem } from './types';

/**
 * SLOT (Agent D): qidiruv maydoni + autocomplete dropdown (GET /search/suggest), bo'sh maydonda — oxirgi qidiruvlar.
 * Ishlatiladi: header GlobalSearch (`delay` = 0, <form> ichida — Enter formani submit qiladi) va
 * bosh sahifa hero (`delay` = 350, debounce).
 *
 * Klaviatura: ↑/↓ — tanlash, Enter — tanlanganini ochish (aks holda odatiy submit), Esc — yopish (yana Esc — tozalash).
 * ARIA: combobox + listbox (aria-activedescendant). Dropdown portal orqali chiziladi (ota konteynerning
 * `overflow-hidden` i uni kesmasligi uchun).
 */
export interface SearchAutocompleteProps {
  value: string;
  /** delay > 0 bo'lsa debounce'dan keyin chaqiriladi */
  onChange: (value: string) => void;
  /** 0 — darhol (controlled), >0 — debounce ms */
  delay?: number;
  /** Takliflarni shu lug'at bilan cheklash */
  dictionaryId?: number;
  placeholder?: string;
  /** Tashqi o'ram */
  className?: string;
  /** <input> klasslari */
  inputClassName?: string;
  autoFocus?: boolean;
  'aria-label'?: string;
}

type Option =
  | { kind: 'word'; key: string; item: SuggestItem }
  | { kind: 'recent'; key: string; item: SearchHistoryItem };

/** Takliflar so'rovi uchun qisqa debounce (maydonning o'z `delay`idan mustaqil) */
const SUGGEST_DEBOUNCE_MS = 150;

const preventBlur = (e: MouseEvent) => e.preventDefault();

export function SearchAutocomplete({
  value,
  onChange,
  delay = 0,
  dictionaryId,
  placeholder = "So'z qidirish…",
  className,
  inputClassName,
  autoFocus,
  'aria-label': ariaLabel,
}: SearchAutocompleteProps) {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const recordSearch = useRecordSearch();
  const removeRecent = useHistoryMutation((id: number) => discoveryApi.removeSearch(id));

  const baseId = useId();
  const listId = `${baseId}-list`;
  const optionId = (i: number) => `${baseId}-opt-${i}`;

  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(value);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  // autoFocus bo'lsa sahifa ochilishidagi birinchi fokus dropdown'ni ochmaydi
  const skipFocusOpen = useRef(Boolean(autoFocus));

  /* ----------------------- qiymat sinxronlash ----------------------- */
  const onChangeRef = useRef(onChange);
  const lastEmitted = useRef(value);
  useEffect(() => {
    onChangeRef.current = onChange;
  });

  const emit = (v: string) => {
    lastEmitted.current = v;
    onChangeRef.current(v);
  };

  // Tashqi qiymat o'zgarsa (orqaga tugmasi, "Balki…" taklifi) — sinxronlash.
  // trim bilan solishtiriladi: ota komponent qiymatni trim qilsa, yozilayotgan oxirgi bo'shliq yo'qolmaydi.
  useEffect(() => {
    if (value.trim() !== lastEmitted.current.trim()) {
      lastEmitted.current = value;
      setText(value);
    }
  }, [value]);

  // delay > 0: debounce bilan uzatish
  useEffect(() => {
    if (delay <= 0 || text === lastEmitted.current) return;
    const t = window.setTimeout(() => {
      lastEmitted.current = text;
      onChangeRef.current(text);
    }, delay);
    return () => window.clearTimeout(t);
  }, [text, delay]);

  /* ----------------------------- data ------------------------------ */
  const trimmed = text.trim();
  const debounced = useDebounce(trimmed, SUGGEST_DEBOUNCE_MS);
  const showRecent = isAuthenticated && open && trimmed === '';
  const suggest = useSuggest(debounced, dictionaryId, open && trimmed !== '');
  const recent = useRecentSearches(DROPDOWN_RECENT_LIMIT, showRecent);

  const options: Option[] = !open
    ? []
    : showRecent
      ? (recent.data?.items ?? []).map((item) => ({ kind: 'recent', key: `r${item.id}`, item }))
      : debounced
        ? (suggest.data?.items ?? []).map((item) => ({ kind: 'word', key: `w${item.id}`, item }))
        : [];

  const settled = !suggest.isFetching && !suggest.isPlaceholderData && debounced === trimmed;
  const loading = open && trimmed !== '' && options.length === 0 && !settled;
  const noResults = open && trimmed !== '' && options.length === 0 && settled && suggest.isSuccess;
  const panelVisible = open && (options.length > 0 || loading || noResults);
  const activeIndex = active < options.length ? active : -1;

  useEffect(() => {
    if (activeIndex < 0) return;
    document.getElementById(optionId(activeIndex))?.scrollIntoView({ block: 'nearest' });
    // optionId — barqaror (baseId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex]);

  /* ---------------------------- actions ---------------------------- */
  const close = () => {
    setOpen(false);
    setActive(-1);
  };

  const chooseWord = (w: SuggestItem) => {
    recordSearch(
      { query: trimmed || w.value, dictionaryId, resultCount: suggest.data?.items.length },
      true,
    );
    close();
    navigate(`/words/${w.id}`);
  };

  const chooseRecent = (r: SearchHistoryItem) => {
    setText(r.query);
    emit(r.query);
    close();
    recordSearch(
      {
        query: r.query,
        dictionaryId: r.dictionaryId ?? undefined,
        resultCount: r.resultCount ?? undefined,
      },
      true,
    );
    // Header: forma bo'lsa — yangi qiymat bilan submit (/?q=…). setTimeout — ota state yangilangandan keyin.
    const form = inputRef.current?.form;
    if (form) window.setTimeout(() => form.requestSubmit(), 0);
  };

  const choose = (opt: Option) =>
    opt.kind === 'word' ? chooseWord(opt.item) : chooseRecent(opt.item);

  const onInput = (e: ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    setText(v);
    setOpen(true);
    setActive(-1);
    if (delay <= 0) emit(v);
  };

  const clear = () => {
    setText('');
    emit('');
    setActive(-1);
    setOpen(true);
    inputRef.current?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;
    const n = options.length;
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (!open) return setOpen(true);
        if (n) setActive((i) => (i + 1 >= n ? 0 : i + 1));
        return;
      case 'ArrowUp':
        e.preventDefault();
        if (!open) return setOpen(true);
        if (n) setActive((i) => (i <= 0 ? n - 1 : i - 1));
        return;
      case 'Enter': {
        const opt = panelVisible && activeIndex >= 0 ? options[activeIndex] : undefined;
        if (opt) {
          e.preventDefault();
          choose(opt);
          return;
        }
        // Odatiy qidiruv: tarixga yozish, debounce'ni kutmasdan uzatish; forma bo'lsa u o'zi submit bo'ladi
        if (trimmed) recordSearch({ query: trimmed, dictionaryId });
        if (delay > 0 && text !== lastEmitted.current) emit(text);
        close();
        return;
      }
      case 'Escape':
        if (panelVisible) {
          e.preventDefault();
          close();
        } else if (text) {
          e.preventDefault();
          clear();
          setOpen(false);
        }
        return;
      case 'Tab':
        close();
        return;
    }
  };

  /* --------------------------- position ---------------------------- */
  const [panelStyle, setPanelStyle] = useState<CSSProperties | null>(null);
  useLayoutEffect(() => {
    if (!panelVisible) return;
    const update = () => {
      const el = wrapperRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vw = window.innerWidth;
      const width = Math.min(Math.max(r.width, 288), vw - 16);
      const left = Math.min(Math.max(r.left, 8), vw - width - 8);
      const maxHeight = Math.max(160, Math.min(440, window.innerHeight - r.bottom - 16));
      setPanelStyle({ top: r.bottom + 6, left, width, maxHeight });
    };
    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
    };
  }, [panelVisible]);

  const fetching = open && trimmed !== '' && suggest.isFetching;

  return (
    <div ref={wrapperRef} className={cn('relative w-full', className)}>
      <Input
        ref={inputRef}
        type="search"
        role="combobox"
        aria-expanded={panelVisible}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={panelVisible && activeIndex >= 0 ? optionId(activeIndex) : undefined}
        aria-label={ariaLabel ?? placeholder}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        enterKeyHint="search"
        maxLength={128}
        value={text}
        onChange={onInput}
        onKeyDown={onKeyDown}
        onFocus={() => {
          if (skipFocusOpen.current) {
            skipFocusOpen.current = false;
            return;
          }
          setOpen(true);
        }}
        onClick={() => setOpen(true)}
        onBlur={close}
        placeholder={placeholder}
        autoFocus={autoFocus}
        leftIcon={fetching ? <Loader2 className="animate-spin" /> : <Search />}
        className={cn('[&::-webkit-search-cancel-button]:hidden', inputClassName)}
        rightSlot={
          text ? (
            <button
              type="button"
              onMouseDown={preventBlur}
              onClick={clear}
              aria-label="Tozalash"
              className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          ) : undefined
        }
      />

      {panelVisible &&
        panelStyle &&
        createPortal(
          <div
            style={panelStyle}
            onMouseDown={preventBlur}
            className="fixed z-40 flex animate-scale-in flex-col overflow-hidden rounded-xl border border-border bg-surface text-foreground shadow-overlay"
          >
            {showRecent && (
              <div className="flex items-center justify-between gap-2 px-3.5 pb-1 pt-2.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Oxirgi qidiruvlar
                </span>
                <Link
                  to="/history"
                  onClick={close}
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Tarix
                </Link>
              </div>
            )}

            <ul
              id={listId}
              role="listbox"
              aria-label={showRecent ? 'Oxirgi qidiruvlar' : "So'z takliflari"}
              className="min-h-0 flex-1 overflow-y-auto p-1.5"
            >
              {options.map((opt, i) => (
                <li
                  key={opt.key}
                  id={optionId(i)}
                  role="option"
                  aria-selected={i === activeIndex}
                  onMouseMove={() => i !== activeIndex && setActive(i)}
                  onClick={() => choose(opt)}
                  className={cn(
                    'flex cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 text-sm',
                    i === activeIndex ? 'bg-muted' : 'hover:bg-muted/60',
                  )}
                >
                  {opt.kind === 'word' ? (
                    <WordOption item={opt.item} query={trimmed} />
                  ) : (
                    <RecentOption
                      item={opt.item}
                      onRemove={() => removeRecent.mutate(opt.item.id)}
                    />
                  )}
                </li>
              ))}
            </ul>

            {loading && (
              <p className="flex items-center gap-2 px-4 py-3 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" />
                Qidirilmoqda…
              </p>
            )}
            {noResults && (
              <p className="px-4 py-3 text-sm text-muted-foreground">
                «{trimmed}» uchun taklif yo&apos;q. Enter bosib to&apos;liq qidiring.
              </p>
            )}
            {options.length > 0 && (
              <p
                aria-hidden
                className="hidden border-t border-border px-3.5 py-2 text-[11px] text-muted-foreground sm:block"
              >
                <kbd className="font-sans">↑↓</kbd> tanlash · <kbd className="font-sans">Enter</kbd>{' '}
                ochish · <kbd className="font-sans">Esc</kbd> yopish
              </p>
            )}
          </div>,
          document.body,
        )}
    </div>
  );
}

function WordOption({ item, query }: { item: SuggestItem; query: string }) {
  const m = item.firstMeaning;
  return (
    <>
      <ArrowUpRight aria-hidden className="size-4 shrink-0 text-muted-foreground" />
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-baseline gap-x-2">
          <span className="headword text-base leading-tight text-foreground">
            {item.match === 'prefix' ? <Highlight text={item.value} query={query} /> : item.value}
          </span>
          <PosBadge title={item.partOfSpeech.title} className="px-1.5 py-0 text-xs" />
          {item.match === 'fuzzy' && (
            <span className="text-[11px] text-muted-foreground">o&apos;xshash</span>
          )}
        </span>
        {m && (
          <span className="block truncate text-xs text-muted-foreground">
            {item.match === 'meaning' && m.shortValue ? (
              <Highlight text={m.shortValue} query={query} />
            ) : (
              (m.shortValue ?? m.value)
            )}
          </span>
        )}
      </span>
    </>
  );
}

function RecentOption({ item, onRemove }: { item: SearchHistoryItem; onRemove: () => void }) {
  return (
    <>
      <Clock aria-hidden className="size-4 shrink-0 text-muted-foreground" />
      <span className="min-w-0 flex-1 truncate">{item.query}</span>
      {item.resultCount !== null && (
        <span className="shrink-0 text-xs text-muted-foreground">{item.resultCount} ta</span>
      )}
      <button
        type="button"
        tabIndex={-1}
        aria-label={`«${item.query}» ni tarixdan o'chirish`}
        title="Tarixdan o'chirish"
        onClick={(e) => {
          e.stopPropagation();
          onRemove();
        }}
        className="-mr-1 flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-surface hover:text-destructive"
      >
        <X className="size-3.5" />
      </button>
    </>
  );
}
