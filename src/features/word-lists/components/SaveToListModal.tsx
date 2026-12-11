import { Check, Globe, Plus, Star } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { getErrorMessage } from '@/api/client';
import type { ID } from '@/api/types';
import { Button, ErrorState, Input, Modal, Skeleton, Spinner } from '@/components/ui';
import { cn } from '@/lib/cn';
import { useCreateWordList, useMyWordLists, useSavedStatus, useSetListMembership } from '../api';
import type { WordListSummary } from '../types';

/**
 * "Ro'yxatga qo'shish…" — ma'noni bir nechta ro'yxatga qo'shish/olib tashlash
 * va shu yerning o'zida yangi ro'yxat yaratish (yaratilgan ro'yxatga ma'no darhol qo'shiladi).
 */
export function SaveToListModal({
  open,
  onClose,
  meaningId,
}: {
  open: boolean;
  onClose: () => void;
  meaningId: ID;
}) {
  const lists = useMyWordLists(open);
  const status = useSavedStatus(meaningId);
  const membership = useSetListMembership();
  const create = useCreateWordList();
  const [title, setTitle] = useState('');
  const [pendingId, setPendingId] = useState<ID | null>(null);

  const memberOf = new Set(status.data?.listIds ?? []);

  const toggle = (list: WordListSummary) => {
    const member = !memberOf.has(list.id);
    setPendingId(list.id);
    membership.mutate(
      { list, meaningId, member },
      {
        onSuccess: () =>
          toast.success(
            member ? `"${list.title}" ro'yxatiga qo'shildi` : `"${list.title}" ro'yxatidan olindi`,
          ),
        onSettled: () => setPendingId(null),
      },
    );
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const value = title.trim();
    if (!value) return;
    try {
      const list = await create.mutateAsync({ title: value });
      setTitle('');
      membership.mutate(
        { list, meaningId, member: true },
        { onSuccess: () => toast.success(`"${list.title}" yaratildi va so'z qo'shildi`) },
      );
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  let body;
  if (lists.isLoading || status.isLoading) {
    body = (
      <div className="flex flex-col gap-2">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-12 w-full rounded-lg" />
        ))}
      </div>
    );
  } else if (lists.error) {
    body = <ErrorState error={lists.error} onRetry={() => void lists.refetch()} className="py-6" />;
  } else {
    body = (
      <ul className="-mx-2 flex flex-col">
        {(lists.data ?? []).map((list) => {
          const checked = memberOf.has(list.id);
          const busy = pendingId === list.id;
          return (
            <li key={list.id}>
              <button
                type="button"
                role="checkbox"
                aria-checked={checked}
                disabled={busy}
                onClick={() => toggle(list)}
                className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none disabled:opacity-70"
              >
                <span
                  aria-hidden
                  className={cn(
                    'flex size-5 shrink-0 items-center justify-center rounded-md border transition-colors',
                    checked
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-input bg-surface',
                  )}
                >
                  {busy ? (
                    <Spinner className="size-3" />
                  ) : (
                    checked && <Check className="size-3.5" strokeWidth={3} />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5 text-sm font-medium">
                    {list.isDefault && (
                      <Star className="size-3.5 shrink-0 fill-current text-warning" aria-hidden />
                    )}
                    <span className="truncate">{list.title}</span>
                    {list.isPublic && (
                      <Globe
                        className="size-3.5 shrink-0 text-muted-foreground"
                        aria-label="Ulashilgan"
                      />
                    )}
                  </span>
                </span>
                <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                  {list.itemCount} ta
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="sm"
      title="Ro'yxatga saqlash"
      description="Ma'no qaysi ro'yxatlarda bo'lishini belgilang"
      footer={
        <>
          <Link
            to="/lists"
            onClick={onClose}
            className="inline-flex h-10 items-center justify-center rounded-lg px-4 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            Ro&apos;yxatlarim
          </Link>
          <Button onClick={onClose}>Tayyor</Button>
        </>
      }
    >
      {body}
      <form onSubmit={submit} className="mt-3 flex gap-2 border-t border-border pt-4">
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={128}
          placeholder="Yangi ro'yxat nomi"
          aria-label="Yangi ro'yxat nomi"
          className="min-w-0 flex-1"
        />
        <Button
          type="submit"
          variant="outline"
          loading={create.isPending}
          disabled={!title.trim()}
          aria-label="Ro'yxat yaratish"
        >
          <Plus />
          <span className="hidden sm:inline">Yaratish</span>
        </Button>
      </form>
    </Modal>
  );
}
