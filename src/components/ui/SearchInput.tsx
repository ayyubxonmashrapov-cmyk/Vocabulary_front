import { Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import { Input } from './Input';

export interface SearchInputProps {
  /** Tashqi (masalan URL'dagi) qiymat */
  value: string;
  /** Debounce'dan keyin chaqiriladi */
  onChange: (value: string) => void;
  placeholder?: string;
  /** ms, default 350 */
  delay?: number;
  className?: string;
  autoFocus?: boolean;
  'aria-label'?: string;
}

/** Debounce qilingan qidiruv maydoni (tozalash tugmasi bilan). */
export function SearchInput({
  value,
  onChange,
  placeholder = 'Qidirish…',
  delay = 350,
  className,
  autoFocus,
  'aria-label': ariaLabel,
}: SearchInputProps) {
  const [text, setText] = useState(value);
  const onChangeRef = useRef(onChange);
  const lastEmitted = useRef(value);

  useEffect(() => {
    onChangeRef.current = onChange;
  });

  // Tashqi qiymat o'zgarsa (masalan orqaga tugmasi) — sinxronlash
  useEffect(() => {
    if (value !== lastEmitted.current) {
      lastEmitted.current = value;
      setText(value);
    }
  }, [value]);

  useEffect(() => {
    if (text === lastEmitted.current) return;
    const t = window.setTimeout(() => {
      lastEmitted.current = text;
      onChangeRef.current(text);
    }, delay);
    return () => window.clearTimeout(t);
  }, [text, delay]);

  return (
    <Input
      type="search"
      value={text}
      autoFocus={autoFocus}
      onChange={(e) => setText(e.target.value)}
      placeholder={placeholder}
      aria-label={ariaLabel ?? placeholder}
      leftIcon={<Search />}
      className={cn('[&::-webkit-search-cancel-button]:hidden', className)}
      rightSlot={
        text ? (
          <button
            type="button"
            onClick={() => setText('')}
            aria-label="Tozalash"
            className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        ) : undefined
      }
    />
  );
}
