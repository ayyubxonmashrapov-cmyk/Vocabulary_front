import { useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { SearchAutocomplete } from '@/features/discovery/SearchAutocomplete';
import { cn } from '@/lib/cn';

/**
 * Headerdagi global qidiruv. Hozircha `/?q=<so'z>` ga yo'naltiradi —
 * dictionary feature bosh sahifada `q` parametrini o'qib natijalarni ko'rsatadi.
 * Maydon + autocomplete — Agent D slot'i (`SearchAutocomplete`); bu fayl tahrirlanmaydi.
 */
export function GlobalSearch({ className }: { className?: string }) {
  const navigate = useNavigate();
  const [sp] = useSearchParams();
  const [q, setQ] = useState(sp.get('q') ?? '');

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const term = q.trim();
    navigate(term ? `/?q=${encodeURIComponent(term)}` : '/');
  };

  return (
    <form role="search" onSubmit={onSubmit} className={cn('w-full max-w-md', className)}>
      <SearchAutocomplete
        value={q}
        onChange={setQ}
        placeholder="So'z qidirish…"
        aria-label="So'z qidirish"
        inputClassName="h-9 bg-surface-2/60"
      />
    </form>
  );
}
