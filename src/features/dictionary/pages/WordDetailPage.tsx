import { BookOpen, ChevronRight, FileQuestion, ListPlus, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getErrorStatus } from '@/api/client';
import {
  dictionaryHooks,
  exampleHooks,
  meaningHooks,
  meaningPropertyHooks,
  pronunciationHooks,
  wordHooks,
} from '@/api/resources';
import type { Example, Pronunciation, WordDetail } from '@/api/types';
import {
  Button,
  buttonVariants,
  Card,
  EmptyState,
  ErrorState,
  PageLoader,
  SpeakButton,
  useConfirm,
} from '@/components/ui';
import { Can } from '@/features/auth/guards';
import { useRecordView } from '@/features/discovery/useRecordView';
import { WordRelationsSection } from '@/features/word-relations/WordRelationsSection';
import { speechLang } from '@/lib/speech';
import { PosBadge } from '../components/EntryBits';
import {
  ExampleFormModal,
  MeaningFormModal,
  PronunciationFormModal,
} from '../components/word/EntryFormModals';
import { MeaningItem, type MeaningActions } from '../components/word/MeaningItem';
import { PronunciationList } from '../components/word/PronunciationList';
import { PropertyPickerModal } from '../components/word/PropertyPickerModal';
import { WordFormModal } from '../components/WordFormModal';
import { useReorderMeanings } from '../hooks';

type WordMeaning = WordDetail['meanings'][number];

type Dialog =
  | { kind: 'word' }
  | { kind: 'meaning'; meaning: WordMeaning | null }
  | { kind: 'example'; meaningId: number; example: Example | null }
  | { kind: 'pronunciation'; pronunciation: Pronunciation | null }
  | { kind: 'properties'; meaningId: number };

export default function WordDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const confirm = useConfirm();
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const close = () => setDialog(null);

  const word = wordHooks.useOne(id);
  const w = word.data;
  const dictionary = dictionaryHooks.useOne(w?.dictionaryId);
  const sourceLanguageId = dictionary.data?.sourceLanguageId;

  const removeWord = wordHooks.useRemove({
    onSuccess: () => navigate(w ? `/dictionaries/${w.dictionaryId}` : '/dictionaries'),
  });
  const removeMeaning = meaningHooks.useRemove();
  const removeExample = exampleHooks.useRemove();
  const removePronunciation = pronunciationHooks.useRemove();
  const removeProperty = meaningPropertyHooks.useRemove({
    successMessage: 'Xususiyat olib tashlandi',
  });
  const reorder = useReorderMeanings(Number(id));
  // Slot: Agent D (discovery) — "yaqinda ko'rilganlar" tarixiga yozish
  useRecordView(w?.id);

  if (word.isLoading) return <PageLoader />;
  if (!w) {
    const notFound = getErrorStatus(word.error) === 404;
    return (
      <Card>
        {notFound ? (
          <EmptyState
            icon={FileQuestion}
            title="So'z topilmadi"
            description="U o'chirilgan yoki havola noto'g'ri bo'lishi mumkin"
            action={
              <Link to="/" className={buttonVariants({ variant: 'outline' })}>
                Qidiruvga qaytish
              </Link>
            }
          />
        ) : (
          <ErrorState error={word.error} onRetry={() => void word.refetch()} />
        )}
      </Card>
    );
  }

  const meanings = w.meanings;
  const nextPosition = meanings.reduce((max, m) => Math.max(max, m.position), 0) + 1;

  const ask = (title: string, description?: string) =>
    confirm({ title, description, confirmText: "O'chirish", variant: 'destructive' });

  const handleDeleteWord = async () => {
    if (
      await ask(
        `"${w.value}" so'zi o'chirilsinmi?`,
        "So'zning barcha ma'nolari, misollari va talaffuzlari ham o'chadi. Amalni qaytarib bo'lmaydi.",
      )
    ) {
      removeWord.mutate(w.id);
    }
  };

  const actions: MeaningActions = {
    onEdit: (m) => setDialog({ kind: 'meaning', meaning: m }),
    onDelete: async (m) => {
      const n = meanings.findIndex((x) => x.id === m.id) + 1;
      if (await ask(`${n}-ma'no o'chirilsinmi?`, "Unga tegishli misollar ham o'chadi.")) {
        removeMeaning.mutate(m.id);
      }
    },
    onMove: (m, dir) => {
      const i = meanings.findIndex((x) => x.id === m.id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= meanings.length) return;
      const next = [...meanings];
      [next[i], next[j]] = [next[j], next[i]];
      reorder.mutate(next);
    },
    onAddExample: (m) => setDialog({ kind: 'example', meaningId: m.id, example: null }),
    onEditExample: (m, e) => setDialog({ kind: 'example', meaningId: m.id, example: e }),
    onDeleteExample: async (e) => {
      if (await ask("Misol o'chirilsinmi?", `“${e.value}”`)) removeExample.mutate(e.id);
    },
    onProperties: (m) => setDialog({ kind: 'properties', meaningId: m.id }),
    onRemoveProperty: (m, propertyId) => removeProperty.mutate(`${m.id}/${propertyId}`),
  };

  const handleDeletePronunciation = async (p: Pronunciation) => {
    if (await ask("Talaffuz o'chirilsinmi?", `${p.category.title}: ${p.value}`)) {
      removePronunciation.mutate(p.id);
    }
  };

  const propsMeaningIndex =
    dialog?.kind === 'properties' ? meanings.findIndex((m) => m.id === dialog.meaningId) : -1;

  return (
    <>
      {/* ---------- Breadcrumb ---------- */}
      <nav
        aria-label="Navigatsiya"
        className="mb-4 flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground"
      >
        <Link to="/dictionaries" className="shrink-0 hover:text-foreground">
          Lug&apos;atlar
        </Link>
        <ChevronRight className="size-3.5 shrink-0" />
        <Link to={`/dictionaries/${w.dictionary.id}`} className="truncate hover:text-foreground">
          {w.dictionary.title}
        </Link>
      </nav>

      <article className="flex flex-col gap-6">
        {/* ---------- Sarlavha ---------- */}
        <Card className="relative overflow-hidden p-5 sm:p-8">
          <div
            aria-hidden
            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-accent to-primary/40"
          />
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-3">
                <h1 className="headword min-w-0 break-words text-4xl leading-tight sm:text-5xl">
                  {w.value}
                </h1>
                <SpeakButton
                  text={w.value}
                  lang={speechLang(dictionary.data?.sourceLanguage.shortCode)}
                  className="mt-1"
                />
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
                <PosBadge title={w.partOfSpeech.title} className="text-base" />
                <Link
                  to={`/dictionaries/${w.dictionary.id}`}
                  className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-primary"
                >
                  <BookOpen className="size-4" />
                  {w.dictionary.title}
                </Link>
                {dictionary.data && (
                  <span className="font-mono text-xs uppercase text-muted-foreground">
                    {dictionary.data.sourceLanguage.shortCode} →{' '}
                    {dictionary.data.targetLanguage.shortCode}
                  </span>
                )}
              </div>
            </div>
            <div className="flex shrink-0 gap-2">
              <Can perm="words:update">
                <Button variant="outline" size="sm" onClick={() => setDialog({ kind: 'word' })}>
                  <Pencil />
                  Tahrirlash
                </Button>
              </Can>
              <Can perm="words:delete">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void handleDeleteWord()}
                  loading={removeWord.isPending}
                  className="text-destructive hover:bg-destructive-soft hover:text-destructive"
                >
                  <Trash2 />
                  O&apos;chirish
                </Button>
              </Can>
            </div>
          </div>

          <div className="mt-5 border-t border-border pt-4 empty:hidden">
            <PronunciationList
              items={w.pronunciations}
              speakText={w.value}
              languageCode={dictionary.data?.sourceLanguage.shortCode}
              onAdd={() => setDialog({ kind: 'pronunciation', pronunciation: null })}
              onEdit={(p) => setDialog({ kind: 'pronunciation', pronunciation: p })}
              onDelete={(p) => void handleDeletePronunciation(p)}
            />
          </div>
        </Card>

        {/* ---------- Ma'nolar ---------- */}
        <Card className="p-5 sm:p-8">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Ma&apos;nolar
              {meanings.length > 0 && (
                <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-xs normal-case tracking-normal">
                  {meanings.length}
                </span>
              )}
            </h2>
            <Can perm="meanings:create">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setDialog({ kind: 'meaning', meaning: null })}
              >
                <Plus />
                Ma&apos;no qo&apos;shish
              </Button>
            </Can>
          </div>

          {meanings.length === 0 ? (
            <EmptyState
              icon={ListPlus}
              title="Hali ma'nolar qo'shilmagan"
              description="So'zning tarjimasi va izohini qo'shing, so'ng misollar biriktiring"
              action={
                <Can perm="meanings:create">
                  <Button onClick={() => setDialog({ kind: 'meaning', meaning: null })}>
                    <Plus />
                    Ma&apos;no qo&apos;shish
                  </Button>
                </Can>
              }
              className="py-10"
            />
          ) : (
            <ol className="divide-y divide-border">
              {meanings.map((m, i) => (
                <MeaningItem
                  key={m.id}
                  meaning={m}
                  index={i}
                  total={meanings.length}
                  reordering={reorder.isPending}
                  actions={actions}
                />
              ))}
            </ol>
          )}
        </Card>

        {/* Slot: Agent R (word-relations) */}
        <WordRelationsSection wordId={w.id} dictionaryId={w.dictionaryId} />
      </article>

      {/* ---------- Modallar ---------- */}
      <WordFormModal
        open={dialog?.kind === 'word'}
        onClose={close}
        dictionaryId={w.dictionaryId}
        sourceLanguageId={sourceLanguageId}
        editing={{ id: w.id, value: w.value, partOfSpeechId: w.partOfSpeechId }}
      />
      <MeaningFormModal
        open={dialog?.kind === 'meaning'}
        onClose={close}
        wordId={w.id}
        editing={dialog?.kind === 'meaning' ? dialog.meaning : null}
        nextPosition={nextPosition}
      />
      <ExampleFormModal
        open={dialog?.kind === 'example'}
        onClose={close}
        meaningId={dialog?.kind === 'example' ? dialog.meaningId : null}
        editing={dialog?.kind === 'example' ? dialog.example : null}
      />
      <PronunciationFormModal
        open={dialog?.kind === 'pronunciation'}
        onClose={close}
        wordId={w.id}
        sourceLanguageId={sourceLanguageId}
        editing={dialog?.kind === 'pronunciation' ? dialog.pronunciation : null}
      />
      <PropertyPickerModal
        open={dialog?.kind === 'properties'}
        onClose={close}
        meaning={propsMeaningIndex >= 0 ? meanings[propsMeaningIndex] : undefined}
        meaningIndex={propsMeaningIndex}
        partOfSpeechId={w.partOfSpeechId}
        partOfSpeechTitle={w.partOfSpeech.title}
      />
    </>
  );
}
