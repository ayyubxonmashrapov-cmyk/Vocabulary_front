import { Link2, ListPlus, MoreVertical, Pencil, Plus, Search, Star, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCrudModal } from '@/components/data';
import {
  Button,
  buttonVariants,
  Card,
  EmptyState,
  ErrorState,
  Menu,
  MenuItem,
  MenuSeparator,
  PageHeader,
} from '@/components/ui';
import { cn } from '@/lib/cn';
import { useMyWordLists } from '../api';
import { WordListCard, WordListCardSkeleton } from '../components/WordListCard';
import { WordListFormModal } from '../components/WordListFormModal';
import { copyListLink, useConfirmDeleteList } from '../hooks';
import type { WordList, WordListSummary } from '../types';

export default function ListsPage() {
  const lists = useMyWordLists();
  const modal = useCrudModal<WordList>();
  const confirmDelete = useConfirmDeleteList();

  const items = lists.data ?? [];
  const total = items.reduce((n, l) => n + l.itemCount, 0);
  const onlyEmptyDefault = items.length === 1 && items[0].isDefault && items[0].itemCount === 0;

  const actions = (list: WordListSummary) => (
    <Menu
      trigger={(p) => (
        <Button {...p} variant="ghost" size="icon-sm" aria-label={`"${list.title}" amallari`}>
          <MoreVertical />
        </Button>
      )}
    >
      {(close) => (
        <>
          <MenuItem
            icon={<Pencil />}
            onClick={() => {
              close();
              modal.openEdit(list);
            }}
          >
            Tahrirlash
          </MenuItem>
          {list.isPublic && (
            <MenuItem
              icon={<Link2 />}
              onClick={() => {
                close();
                void copyListLink(list.id);
              }}
            >
              Havolani nusxalash
            </MenuItem>
          )}
          {!list.isDefault && (
            <>
              <MenuSeparator />
              <MenuItem
                destructive
                icon={<Trash2 />}
                onClick={() => {
                  close();
                  void confirmDelete(list);
                }}
              >
                O&apos;chirish
              </MenuItem>
            </>
          )}
        </>
      )}
    </Menu>
  );

  let body;
  if (lists.isLoading) {
    body = (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <WordListCardSkeleton key={i} />
        ))}
      </div>
    );
  } else if (lists.error) {
    body = (
      <Card>
        <ErrorState error={lists.error} onRetry={() => void lists.refetch()} />
      </Card>
    );
  } else if (items.length === 0) {
    body = (
      <Card>
        <EmptyState
          icon={ListPlus}
          title="Hozircha ro'yxatlar yo'q"
          description="Birinchi ro'yxatingizni yarating"
          action={
            <Button onClick={modal.openCreate}>
              <Plus />
              Yangi ro&apos;yxat
            </Button>
          }
        />
      </Card>
    );
  } else {
    body = (
      <div className="flex flex-col gap-6">
        {onlyEmptyDefault && (
          <Card className="flex flex-col gap-4 border-dashed p-5 sm:flex-row sm:items-center">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-warning-soft text-warning">
              <Star className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-medium">So&apos;zlarni saqlashni boshlang</p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Qidiruv natijasida yoki so&apos;z sahifasida yulduzcha tugmasini bosing — so&apos;z
                «Saqlanganlar»ga tushadi. Keyin uni flesh-kartalar va testlar bilan o&apos;rganasiz.
              </p>
            </div>
            <Link to="/" className={buttonVariants({ variant: 'outline', className: 'shrink-0' })}>
              <Search />
              So&apos;z qidirish
            </Link>
          </Card>
        )}
        <div
          className={cn(
            'grid gap-4 transition-opacity sm:grid-cols-2 lg:grid-cols-3',
            lists.isFetching && 'opacity-80',
          )}
        >
          {items.map((list) => (
            <WordListCard key={list.id} list={list} actions={actions(list)} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title="Mening ro'yxatlarim"
        description={
          lists.data
            ? `${items.length} ta ro'yxat · jami ${total} ta yozuv`
            : "Saqlangan so'zlar va shaxsiy ro'yxatlar"
        }
        actions={
          <Button onClick={modal.openCreate}>
            <Plus />
            Yangi ro&apos;yxat
          </Button>
        }
      />
      {body}
      <WordListFormModal open={modal.open} onClose={modal.close} editing={modal.editing} />
    </>
  );
}
