import { BookX, Pencil, Plus, Power, PowerOff } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getErrorStatus } from '@/api/client';
import { dictionaryHooks, wordHooks } from '@/api/resources';
import type { Word } from '@/api/types';
import { ResourceTable, RowActions, useCrudModal, type Column } from '@/components/data';
import {
  Badge,
  Button,
  buttonVariants,
  Card,
  EmptyState,
  ErrorState,
  PageHeader,
  PageLoader,
  SearchInput,
  Select,
  useConfirm,
} from '@/components/ui';
import { Can } from '@/features/auth/guards';
import { useAuth } from '@/features/auth/useAuth';
import { OfflineDictionaryActions } from '@/features/offline/OfflineControls';
import { formatNumber } from '@/lib/format';
import { useListParams } from '@/lib/useListParams';
import { DictionaryFormModal } from '../components/DictionaryFormModal';
import { PosBadge } from '../components/EntryBits';
import { WordFormModal } from '../components/WordFormModal';
import { useDictionaryWords, usePartsOfSpeech, useToggleDictionaryActive } from '../hooks';

function Stat({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Card className="flex min-w-0 flex-col gap-1 px-4 py-3">
      <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
      <span className="truncate text-sm font-medium">{children}</span>
    </Card>
  );
}

const columns: Column<Word>[] = [
  {
    key: 'value',
    header: "So'z",
    cell: (w) => (
      <Link
        to={`/words/${w.id}`}
        onClick={(e) => e.stopPropagation()}
        className="headword text-lg text-foreground hover:text-primary"
      >
        {w.value}
      </Link>
    ),
  },
  {
    key: 'pos',
    header: 'Turkum',
    cell: (w) => <PosBadge title={w.partOfSpeech.title} />,
  },
];

export default function DictionaryDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const confirm = useConfirm();
  const { hasPermission } = useAuth();

  const dictionary = dictionaryHooks.useOne(id);
  const d = dictionary.data;
  const toggle = useToggleDictionaryActive();
  const editDict = useCrudModal<NonNullable<typeof d>>();

  const { params, setPage, setLimit, setSearch, getFilter, setFilter } = useListParams({
    limit: 20,
  });
  const posFilter = Number(getFilter('pos')) || undefined;
  const words = useDictionaryWords(
    { ...params, dictionaryId: Number(id), partOfSpeechId: posFilter },
    !!d,
  );
  const pos = usePartsOfSpeech(d?.sourceLanguageId);
  const wordModal = useCrudModal<Word>();
  const removeWord = wordHooks.useRemove();

  const canUpdateWord = hasPermission('words:update');
  const canDeleteWord = hasPermission('words:delete');

  if (dictionary.isLoading) return <PageLoader />;
  if (!d) {
    const notFound = getErrorStatus(dictionary.error) === 404;
    return (
      <Card>
        {notFound ? (
          <EmptyState
            icon={BookX}
            title="Lug'at topilmadi"
            description="U o'chirilgan yoki havola noto'g'ri bo'lishi mumkin"
            action={
              <Link to="/dictionaries" className={buttonVariants({ variant: 'outline' })}>
                Lug&apos;atlarga qaytish
              </Link>
            }
          />
        ) : (
          <ErrorState error={dictionary.error} onRetry={() => void dictionary.refetch()} />
        )}
      </Card>
    );
  }

  const handleDeleteWord = async (w: Word) => {
    const ok = await confirm({
      title: `"${w.value}" so'zi o'chirilsinmi?`,
      description: "So'zning barcha ma'nolari, misollari va talaffuzlari ham o'chadi.",
      confirmText: "O'chirish",
      variant: 'destructive',
    });
    if (ok) removeWord.mutate(w.id);
  };

  const filtered = !!params.search || !!posFilter;
  const posOptions = (pos.data?.items ?? []).map((p) => ({ value: p.id, label: p.title }));

  return (
    <>
      <PageHeader
        back={{ to: '/dictionaries', label: "Lug'atlar" }}
        title={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-serif">{d.title}</span>
            {d.isActive ? (
              <Badge variant="success">Faol</Badge>
            ) : (
              <Badge variant="outline">Nofaol</Badge>
            )}
          </span>
        }
        description={d.description || undefined}
        actions={
          <>
            <OfflineDictionaryActions dictionary={d} />
            <Can perm="dictionaries:update">
              <Button variant="outline" onClick={() => toggle(d)} loading={toggle.isPending}>
                {d.isActive ? <PowerOff /> : <Power />}
                {d.isActive ? 'Nofaol qilish' : 'Faollashtirish'}
              </Button>
              <Button variant="outline" onClick={() => editDict.openEdit(d)}>
                <Pencil />
                Tahrirlash
              </Button>
            </Can>
            <Can perm="words:create">
              <Button onClick={wordModal.openCreate}>
                <Plus />
                So&apos;z qo&apos;shish
              </Button>
            </Can>
          </>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Manba til">
          <span className="font-mono text-xs uppercase text-muted-foreground">
            {d.sourceLanguage.shortCode}
          </span>{' '}
          {d.sourceLanguage.title}
        </Stat>
        <Stat label="Tarjima tili">
          <span className="font-mono text-xs uppercase text-muted-foreground">
            {d.targetLanguage.shortCode}
          </span>{' '}
          {d.targetLanguage.title}
        </Stat>
        <Stat label="So'zlar">
          <span className="text-base font-semibold">{formatNumber(d.wordCount)}</span>
        </Stat>
        <Stat label="So'z turkumlari">
          <span className="text-base font-semibold">
            {pos.data ? formatNumber(pos.data.meta.total) : '—'}
          </span>
        </Stat>
      </div>

      <ResourceTable
        toolbar={
          <>
            <SearchInput
              value={params.search}
              onChange={setSearch}
              placeholder="So'z qidirish…"
              className="sm:max-w-sm"
            />
            <div className="sm:w-56">
              <Select
                aria-label="So'z turkumi"
                value={posFilter ?? ''}
                onChange={(e) => setFilter('pos', e.target.value)}
                placeholder="Barcha turkumlar"
                options={posOptions}
              />
            </div>
          </>
        }
        columns={columns}
        data={words.data}
        isLoading={words.isLoading}
        isFetching={words.isFetching}
        error={words.error}
        onRetry={() => void words.refetch()}
        rowKey={(w) => w.id}
        onRowClick={(w) => navigate(`/words/${w.id}`)}
        onPageChange={setPage}
        onLimitChange={setLimit}
        empty={{
          title: filtered ? 'Hech narsa topilmadi' : "Lug'atda hali so'z yo'q",
          description: filtered
            ? "Qidiruv yoki filtrni o'zgartirib ko'ring"
            : "Birinchi so'zni qo'shing — keyin unga ma'nolar va misollar biriktirasiz",
          action: !filtered && (
            <Can perm="words:create">
              <Button variant="outline" onClick={wordModal.openCreate}>
                <Plus />
                So&apos;z qo&apos;shish
              </Button>
            </Can>
          ),
        }}
        actions={
          canUpdateWord || canDeleteWord
            ? (w) => (
                <RowActions
                  onEdit={canUpdateWord ? () => wordModal.openEdit(w) : undefined}
                  onDelete={canDeleteWord ? () => void handleDeleteWord(w) : undefined}
                />
              )
            : undefined
        }
      />

      <WordFormModal
        open={wordModal.open}
        onClose={wordModal.close}
        dictionaryId={d.id}
        sourceLanguageId={d.sourceLanguageId}
        editing={wordModal.editing}
        onCreated={(w) => navigate(`/words/${w.id}`)}
      />
      <DictionaryFormModal
        open={editDict.open}
        onClose={editDict.close}
        editing={editDict.editing}
      />
    </>
  );
}
