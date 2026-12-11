import { Pencil, Plus, X } from 'lucide-react';
import type { Pronunciation } from '@/api/types';
import { Button, SpeakButton } from '@/components/ui';
import { Can } from '@/features/auth/guards';
import { useAuth } from '@/features/auth/useAuth';
import { speechLang } from '@/lib/speech';
import { AudioButton } from '../EntryBits';

/** So'z sarlavhasi ostidagi talaffuzlar qatori: kategoriya + IPA + audio. */
export function PronunciationList({
  items,
  speakText,
  languageCode,
  onAdd,
  onEdit,
  onDelete,
}: {
  items: Pronunciation[];
  /** Audio fayl yo'q bo'lsa TTS bilan o'qiladigan matn (so'z) */
  speakText?: string;
  /** Lug'at manba tilining qisqa kodi (masalan `en`) — TTS ovozini tanlash uchun */
  languageCode?: string;
  onAdd: () => void;
  onEdit: (p: Pronunciation) => void;
  onDelete: (p: Pronunciation) => void;
}) {
  const { hasPermission } = useAuth();
  const canEdit = hasPermission('pronunciations:update');
  const canDelete = hasPermission('pronunciations:delete');
  const canAdd = hasPermission('pronunciations:create');

  if (items.length === 0 && !canAdd) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {items.map((p) => (
        <div
          key={p.id}
          className="group inline-flex max-w-full items-center gap-2 rounded-full border border-border bg-surface-2/60 py-1 pl-3 pr-1"
        >
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            {p.category.title}
          </span>
          <span className="min-w-0 truncate font-serif text-base text-foreground">{p.value}</span>
          {p.audio ? (
            <AudioButton src={p.audio} label={`${p.category.title} ${p.value}`} />
          ) : speakText ? (
            <SpeakButton
              text={speakText}
              lang={speechLang(languageCode, p.category.title)}
              label={`${p.category.title} ${p.value}`}
            />
          ) : (
            <span className="w-1" />
          )}
          {(canEdit || canDelete) && (
            <span className="flex items-center">
              {canEdit && (
                <button
                  type="button"
                  onClick={() => onEdit(p)}
                  aria-label={`Tahrirlash: ${p.category.title}`}
                  title="Tahrirlash"
                  className="flex size-7 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <Pencil className="size-3.5" />
                </button>
              )}
              {canDelete && (
                <button
                  type="button"
                  onClick={() => onDelete(p)}
                  aria-label={`O'chirish: ${p.category.title}`}
                  title="O'chirish"
                  className="flex size-7 items-center justify-center rounded-full text-muted-foreground hover:bg-destructive-soft hover:text-destructive"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </span>
          )}
        </div>
      ))}
      <Can perm="pronunciations:create">
        <Button
          variant="ghost"
          size="sm"
          onClick={onAdd}
          className="rounded-full text-muted-foreground"
        >
          <Plus />
          Talaffuz
        </Button>
      </Can>
    </div>
  );
}
