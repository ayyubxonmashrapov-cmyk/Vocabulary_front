import { BookOpen, MoreVertical, Pencil, Plus, Power, PowerOff, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { dictionaryHooks } from '@/api/resources';
import type { Dictionary } from '@/api/types';
import { useCrudModal } from '@/components/data';
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  Menu,
  MenuItem,
  MenuSeparator,
  PageHeader,
  Pagination,
  SearchInput,
  Select,
  useConfirm,
} from '@/components/ui';
import { Can } from '@/features/auth/guards';
import { useAuth } from '@/features/auth/useAuth';
import { cn } from '@/lib/cn';
import { useListParams } from '@/lib/useListParams';
import { DictionaryCard, DictionaryCardSkeleton } from '../components/DictionaryCard';
import { DictionaryFormModal } from '../components/DictionaryFormModal';
import { useToggleDictionaryActive } from '../hooks';

const STATUS_OPTIONS = [
  { value: 'active', label: 'Faqat faol' },
  { value: 'inactive', label: 'Faqat nofaol' },
];

export default function DictionariesPage() {
  const navigate = useNavigate();
  const { params, setPage, setLimit, setSearch, getFilter, setFilter } = useListParams({
    limit: 12,
  });
  const status = getFilter('status');
  const list = dictionaryHooks.useList({
    ...params,
    isActive: status === 'active' ? true : status === 'inactive' ? false : undefined,
  });
  const toggle = useToggleDictionaryActive();
  const remove = dictionaryHooks.useRemove();
  const modal = useCrudModal<Dictionary>();
  const confirm = useConfirm();
  const { hasPermission, isAuthenticated } = useAuth();
  const canUpdate = hasPermission('dictionaries:update');
  const canDelete = hasPermission('dictionaries:delete');

  const handleDelete = async (d: Dictionary) => {
    const ok = await confirm({
      title: `"${d.title}" lug'ati o'chirilsinmi?`,
      description:
        d.wordCount > 0
          ? `Lug'atdagi ${d.wordCount} ta so'z ham ma'nolari, misollari va talaffuzlari bilan birga o'chib ketadi. Amalni qaytarib bo'lmaydi.`
          : "Amalni qaytarib bo'lmaydi.",
      confirmText: "O'chirish",
      variant: 'destructive',
    });
    if (ok) remove.mutate(d.id);
  };

  const items = list.data?.items ?? [];
  const filtered = !!params.search || !!status;

  const actions = (d: Dictionary) =>
    canUpdate || canDelete ? (
      <Menu
        trigger={(p) => (
          <Button {...p} variant="ghost" size="icon-sm" aria-label="Amallar">
            <MoreVertical />
          </Button>
        )}
      >
        {(close) => (
          <>
            {canUpdate && (
              <>
                <MenuItem
                  icon={<Pencil />}
                  onClick={() => {
                    close();
                    modal.openEdit(d);
                  }}
                >
                  Tahrirlash
                </MenuItem>
                <MenuItem
                  icon={d.isActive ? <PowerOff /> : <Power />}
                  onClick={() => {
                    close();
                    toggle(d);
                  }}
                >
                  {d.isActive ? 'Nofaol qilish' : 'Faollashtirish'}
                </MenuItem>
              </>
            )}
            {canUpdate && canDelete && <MenuSeparator />}
            {canDelete && (
              <MenuItem
                destructive
                icon={<Trash2 />}
                onClick={() => {
                  close();
                  void handleDelete(d);
                }}
              >
                O&apos;chirish
              </MenuItem>
            )}
          </>
        )}
      </Menu>
    ) : undefined;

  let body;
  if (list.isLoading && !list.data) {
    body = (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <DictionaryCardSkeleton key={i} />
        ))}
      </div>
    );
  } else if (list.error && !list.data) {
    body = (
      <Card>
        <ErrorState error={list.error} onRetry={() => void list.refetch()} />
      </Card>
    );
  } else if (items.length === 0) {
    body = (
      <Card>
        <EmptyState
          icon={BookOpen}
          title={filtered ? 'Hech narsa topilmadi' : "Hozircha lug'atlar yo'q"}
          description={
            filtered ? "Qidiruv yoki filtrni o'zgartirib ko'ring" : "Birinchi lug'atni yarating"
          }
          action={
            !filtered && (
              <Can perm="dictionaries:create">
                <Button onClick={modal.openCreate}>
                  <Plus />
                  Lug&apos;at yaratish
                </Button>
              </Can>
            )
          }
        />
      </Card>
    );
  } else {
    body = (
      <div
        className={cn(
          'grid gap-4 transition-opacity sm:grid-cols-2 lg:grid-cols-3',
          list.isFetching && 'opacity-70',
        )}
      >
        {items.map((d) => (
          <DictionaryCard key={d.id} dictionary={d} actions={actions(d)} />
        ))}
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title="Lug'atlar"
        description="Barcha lug'atlar: til juftligi, so'zlar soni va holati"
        actions={
          <Can perm="dictionaries:create">
            <Button onClick={modal.openCreate}>
              <Plus />
              Lug&apos;at yaratish
            </Button>
          </Can>
        }
      />

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <SearchInput
            value={params.search}
            onChange={setSearch}
            placeholder="Nomi bo'yicha qidirish…"
            className="sm:max-w-sm"
          />
          {/* Mehmonga faqat faol lug'atlar keladi */}
          {isAuthenticated && (
            <div className="sm:w-48">
              <Select
                aria-label="Holat"
                value={status}
                onChange={(e) => setFilter('status', e.target.value)}
                placeholder="Barcha holatlar"
                options={STATUS_OPTIONS}
              />
            </div>
          )}
        </div>
        {body}
        <Pagination
          meta={list.data?.meta}
          onPageChange={setPage}
          onLimitChange={setLimit}
          limitOptions={[12, 24, 48, 96]}
        />
      </div>

      <DictionaryFormModal
        open={modal.open}
        onClose={modal.close}
        editing={modal.editing}
        onCreated={(d) => navigate(`/dictionaries/${d.id}`)}
      />
    </>
  );
}
