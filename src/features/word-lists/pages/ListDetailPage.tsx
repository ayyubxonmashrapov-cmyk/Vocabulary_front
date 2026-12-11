import {
  BookOpen,
  Brain,
  Globe,
  Link2,
  ListX,
  MoreVertical,
  Pencil,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getErrorStatus } from '@/api/client';
import type { ID } from '@/api/types';
import {
  Badge,
  Button,
  buttonVariants,
  Card,
  EmptyState,
  ErrorState,
  Menu,
  MenuItem,
  MenuSeparator,
  PageHeader,
  PageLoader,
  Pagination,
  SearchInput,
  Skeleton,
} from '@/components/ui';
import { useAuth } from '@/features/auth/useAuth';
import { cn } from '@/lib/cn';
import { useListParams } from '@/lib/useListParams';
import { useRemoveListItem, useWordList, useWordListItems } from '../api';
import { ListEntryRow } from '../components/ListEntryRow';
import { WordListFormModal } from '../components/WordListFormModal';
import { copyListLink, useConfirmDeleteList } from '../hooks';

/** Test uchun backend kamida 4 ta ma'no talab qiladi */
const QUIZ_MIN_ITEMS = 4;

function ItemsSkeleton() {
  return (
    <ul className="divide-y divide-border">
      {Array.from({ length: 4 }, (_, i) => (
        <li key={i} className="space-y-2 px-4 py-4 sm:px-5">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-3/4" />
        </li>
      ))}
    </ul>
  );
}

export default function ListDetailPage() {
  const { id: rawId } = useParams();
  const id: ID | undefined = /^\d+$/.test(rawId ?? '') ? Number(rawId) : undefined;
  const { user } = useAuth();
  const { params, setPage, setLimit, setSearch } = useListParams({ limit: 20 });
  const list = useWordList(id);
  const items = useWordListItems(id, params);
  const removeItem = useRemoveListItem();
  const confirmDelete = useConfirmDeleteList('/lists');
  const [editOpen, setEditOpen] = useState(false);
  const [removingId, setRemovingId] = useState<ID | null>(null);

  if (id === undefined || getErrorStatus(list.error) === 404) {
    return (
      <Card>
        <EmptyState
          icon={ListX}
          title="Ro'yxat topilmadi"
          description="Ro'yxat o'chirilgan yoki sizga tegishli emas"
          action={
            <Link to="/lists" className={buttonVariants({ variant: 'outline' })}>
              Ro&apos;yxatlarimga qaytish
            </Link>
          }
        />
      </Card>
    );
  }
  if (list.isLoading) return <PageLoader />;
  if (list.error || !list.data) {
    return (
      <Card>
        <ErrorState error={list.error} onRetry={() => void list.refetch()} />
      </Card>
    );
  }

  const l = list.data;
  const isOwner = user?.id === l.userId;
  const count = l.itemCount;
  const entries = items.data?.items ?? [];

  const handleRemove = (meaningId: ID) => {
    setRemovingId(meaningId);
    removeItem.mutate(
      { listId: l.id, meaningId },
      {
        onSettled: () => setRemovingId(null),
        onSuccess: () => {
          // Oxirgi sahifadagi yagona element o'chsa — oldingi sahifaga
          if (entries.length === 1 && params.page > 1) setPage(params.page - 1);
        },
      },
    );
  };

  const studyActions = isOwner && (
    <>
      {count > 0 ? (
        <Link
          to={`/study/review?listId=${l.id}`}
          className={buttonVariants({ variant: 'primary' })}
        >
          <Brain />
          O&apos;rganish
        </Link>
      ) : (
        <Button disabled title="Avval ro'yxatga so'z qo'shing">
          <Brain />
          O&apos;rganish
        </Button>
      )}
      {count >= QUIZ_MIN_ITEMS ? (
        <Link
          to={`/study/quiz?source=list&sourceId=${l.id}`}
          className={buttonVariants({ variant: 'outline' })}
        >
          <BookOpen />
          Test
        </Link>
      ) : (
        <Button
          variant="outline"
          disabled
          title={`Test uchun kamida ${QUIZ_MIN_ITEMS} ta so'z kerak`}
        >
          <BookOpen />
          Test
        </Button>
      )}
      <Menu
        trigger={(p) => (
          <Button {...p} variant="ghost" size="icon" aria-label="Ro'yxat amallari">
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
                setEditOpen(true);
              }}
            >
              Tahrirlash
            </MenuItem>
            {l.isPublic && (
              <MenuItem
                icon={<Link2 />}
                onClick={() => {
                  close();
                  void copyListLink(l.id);
                }}
              >
                Havolani nusxalash
              </MenuItem>
            )}
            {!l.isDefault && (
              <>
                <MenuSeparator />
                <MenuItem
                  destructive
                  icon={<Trash2 />}
                  onClick={() => {
                    close();
                    void confirmDelete(l);
                  }}
                >
                  O&apos;chirish
                </MenuItem>
              </>
            )}
          </>
        )}
      </Menu>
    </>
  );

  let body;
  if (items.isLoading) {
    body = <ItemsSkeleton />;
  } else if (items.error) {
    body = <ErrorState error={items.error} onRetry={() => void items.refetch()} />;
  } else if (entries.length === 0) {
    body = params.search ? (
      <EmptyState
        icon={Search}
        title="Hech narsa topilmadi"
        description="Qidiruv so'zini o'zgartirib ko'ring"
      />
    ) : (
      <EmptyState
        icon={Star}
        title="Ro'yxat bo'sh"
        description={
          isOwner
            ? "So'z sahifasida yoki qidiruv natijasida yulduzcha va «Ro'yxatga qo'shish» tugmalari orqali so'z qo'shing"
            : "Bu ro'yxatda hali so'z yo'q"
        }
        action={
          isOwner && (
            <Link to="/" className={buttonVariants({ variant: 'outline' })}>
              <Search />
              So&apos;z qidirish
            </Link>
          )
        }
      />
    );
  } else {
    body = (
      <ul
        className={cn(
          'divide-y divide-border transition-opacity',
          items.isPlaceholderData && 'opacity-60',
        )}
      >
        {entries.map((e) => (
          <ListEntryRow
            key={e.meaningId}
            entry={e}
            removing={removingId === e.meaningId}
            onRemove={isOwner ? () => handleRemove(e.meaningId) : undefined}
          />
        ))}
      </ul>
    );
  }

  return (
    <>
      <PageHeader
        back={isOwner ? { to: '/lists', label: "Ro'yxatlarim" } : undefined}
        title={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="break-words">{l.title}</span>
            {l.isDefault && <Badge variant="warning">Asosiy</Badge>}
            {l.isPublic && (
              <Badge variant="outline" className="gap-1">
                <Globe className="size-3" />
                Ulashilgan
              </Badge>
            )}
          </span>
        }
        description={
          <>
            {l.description && <span className="block">{l.description}</span>}
            <span>
              {count} ta so&apos;z{!isOwner && " · boshqa foydalanuvchining ro'yxati"}
            </span>
          </>
        }
        actions={studyActions}
      />

      <Card className="overflow-hidden">
        {(count > 0 || params.search) && (
          <div className="border-b border-border p-4 sm:px-5">
            <SearchInput
              value={params.search}
              onChange={setSearch}
              placeholder="So'z yoki ma'no bo'yicha qidirish…"
              className="sm:max-w-sm"
              aria-label="Ro'yxat ichida qidirish"
            />
          </div>
        )}
        {body}
      </Card>

      <Pagination
        meta={items.data?.meta}
        onPageChange={setPage}
        onLimitChange={setLimit}
        className="mt-4"
      />

      {isOwner && (
        <WordListFormModal open={editOpen} onClose={() => setEditOpen(false)} editing={l} />
      )}
    </>
  );
}
