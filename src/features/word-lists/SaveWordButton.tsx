import { ListPlus, Star } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/cn';
import { useSavedStatus, useToggleSaved } from './api';
import { SaveToListModal } from './components/SaveToListModal';

/**
 * SLOT (Agent L): yulduzcha — ma'noni "Saqlanganlar"ga qo'shish/olib tashlash (optimistik)
 * + "Ro'yxatga qo'shish…" tugmasi (ro'yxatlarni tanlash / yangi ro'yxat yaratish modali).
 * Renderlanadigan joylar: so'z sahifasidagi har bir ma'no (MeaningItem) va qidiruv natijasi (WordResultItem,
 * `meaningId` = firstMeaning.id; firstMeaning yo'q bo'lsa `meaningId` undefined → hech narsa chiqmaydi).
 * Holat GET /saved/status orqali olinadi — bir vaqtda render bo'lgan tugmalar bitta so'rovga yig'iladi.
 */
export interface SaveWordButtonProps {
  wordId: number;
  meaningId?: number | null;
  /** `sm` — qidiruv natijasida, `md` — so'z sahifasida */
  size?: 'sm' | 'md';
  className?: string;
}

export function SaveWordButton({ meaningId, size = 'md', className }: SaveWordButtonProps) {
  const status = useSavedStatus(meaningId);
  const toggle = useToggleSaved();
  const [pickerOpen, setPickerOpen] = useState(false);

  if (!meaningId) return null;

  const saved = status.data?.inDefault ?? false;
  const otherLists = (status.data?.listIds.length ?? 0) - (saved ? 1 : 0);
  const loading = status.isLoading;
  const sm = size === 'sm';

  const btn = cn(
    'inline-flex items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50',
    'size-8',
  );

  return (
    <div className={cn('inline-flex items-center', className)}>
      <button
        type="button"
        aria-pressed={saved}
        aria-label={saved ? 'Saqlanganlardan olib tashlash' : 'Saqlash'}
        title={saved ? 'Saqlanganlardan olib tashlash' : "Saqlanganlarga qo'shish"}
        disabled={loading}
        onClick={() => toggle.mutate({ meaningId, saved: !saved })}
        className={cn(
          btn,
          saved
            ? 'text-warning hover:bg-warning-soft'
            : 'text-muted-foreground hover:bg-muted hover:text-foreground',
        )}
      >
        <Star
          className={cn(sm ? 'size-4' : 'size-[18px]', saved && 'fill-current')}
          strokeWidth={saved ? 2 : 1.75}
        />
      </button>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label="Ro'yxatga qo'shish…"
        title={otherLists > 0 ? `Yana ${otherLists} ta ro'yxatda` : "Ro'yxatga qo'shish…"}
        disabled={loading}
        onClick={() => setPickerOpen(true)}
        className={cn(
          btn,
          'relative',
          otherLists > 0
            ? 'text-primary hover:bg-primary-soft'
            : 'text-muted-foreground hover:bg-muted hover:text-foreground',
        )}
      >
        <ListPlus className={sm ? 'size-4' : 'size-[18px]'} strokeWidth={1.75} />
        {otherLists > 0 && (
          <span
            aria-hidden
            className="absolute right-1 top-1 size-1.5 rounded-full bg-primary ring-2 ring-surface"
          />
        )}
      </button>
      {pickerOpen && (
        <SaveToListModal open onClose={() => setPickerOpen(false)} meaningId={meaningId} />
      )}
    </div>
  );
}
