import { useState } from 'react';
import type { DefaultValues, UseFormReturn } from 'react-hook-form';
import { wordHooks } from '@/api/resources';
import type { WordListItem } from '@/api/types';
import { ResourceFormModal } from '@/components/data';
import { Checkbox, FormField, Select, Textarea } from '@/components/ui';
import { useCreateWordRelation } from '../api';
import { isSymmetricType, NOTE_MAX, RELATION_TYPE_LABELS, RELATION_TYPES } from '../constants';
import { linkWordSchema, type LinkWordFormOutput, type LinkWordFormValues } from '../schemas';
import type { RelationGroup } from '../types';
import { WordPicker } from './WordPicker';

const TYPE_OPTIONS = RELATION_TYPES.map((t) => ({ value: t, label: RELATION_TYPE_LABELS[t] }));

const DEFAULT_VALUES: DefaultValues<LinkWordFormValues> = {
  type: 'synonym',
  meaningId: '',
  note: '',
  symmetric: true,
};

/** "Aloqa qo'shish": so'z qidirish, tur, ixtiyoriy ma'no, izoh va ikki tomonlama belgisi. */
export function LinkWordModal({
  open,
  onClose,
  wordId,
  dictionaryId,
  existing,
}: {
  open: boolean;
  onClose: () => void;
  wordId: number;
  dictionaryId?: number;
  /** Joriy aloqalar — allaqachon bog'langan so'zlarni belgilash uchun */
  existing: RelationGroup[];
}) {
  const create = useCreateWordRelation();

  const submit = ({ relatedWordId, type, meaningId, note, symmetric }: LinkWordFormOutput) =>
    create.mutateAsync({
      wordId,
      relatedWordId,
      type,
      meaningId,
      note,
      ...(isSymmetricType(type) && { symmetric }),
    });

  return (
    <ResourceFormModal<LinkWordFormValues, LinkWordFormOutput>
      open={open}
      onClose={onClose}
      size="lg"
      title="Aloqa qo'shish"
      description="Sinonim, antonim, bog'liq so'z, ibora yoki frazali fe'lni bog'lang"
      schema={linkWordSchema}
      defaultValues={DEFAULT_VALUES}
      submitText="Bog'lash"
      onSubmit={submit}
    >
      {(form) => (
        <LinkWordFields
          form={form}
          wordId={wordId}
          dictionaryId={dictionaryId}
          existing={existing}
        />
      )}
    </ResourceFormModal>
  );
}

function LinkWordFields({
  form,
  wordId,
  dictionaryId,
  existing,
}: {
  form: UseFormReturn<LinkWordFormValues, unknown, LinkWordFormOutput>;
  wordId: number;
  dictionaryId?: number;
  existing: RelationGroup[];
}) {
  const {
    register,
    setValue,
    watch,
    formState: { errors },
  } = form;
  const [picked, setPicked] = useState<WordListItem | null>(null);
  const word = wordHooks.useOne(wordId);
  const meanings = word.data?.meanings ?? [];

  const type = watch('type');
  const relatedWordId = watch('relatedWordId');
  const selected = picked && picked.id === relatedWordId ? picked : null;
  const symmetricType = isSymmetricType(type);

  const linkedOfType = new Set(
    existing
      .filter((g) => g.type === type && g.direction === 'out')
      .flatMap((g) => g.items.map((i) => i.word.id)),
  );

  const select = (w: WordListItem | null) => {
    setPicked(w);
    // Tanlov bekor qilinsa qiymat bo'shatiladi — yuborishda "so'zni tanlang" xatosi chiqadi
    setValue('relatedWordId', w?.id as number, { shouldValidate: !!w });
  };

  const headword = word.data?.value ?? "Bu so'z";
  const target = selected?.value ?? '…';
  const typeHint =
    type === 'idiom'
      ? `«${target}» — «${headword}» so'zi ishtirok etgan ibora sifatida qo'shiladi`
      : type === 'phrasal_verb'
        ? `«${target}» — «${headword}» so'zining frazali fe'li sifatida qo'shiladi`
        : undefined;

  return (
    <>
      <FormField label="Bog'lanadigan so'z" required error={errors.relatedWordId?.message}>
        <WordPicker
          dictionaryId={dictionaryId}
          excludeId={wordId}
          selected={selected}
          onSelect={select}
          isLinked={(id) => linkedOfType.has(id)}
          invalid={!!errors.relatedWordId}
        />
      </FormField>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Aloqa turi" required error={errors.type?.message} hint={typeHint}>
          <Select options={TYPE_OPTIONS} {...register('type')} />
        </FormField>

        <FormField
          label="Ma'no"
          error={errors.meaningId?.message}
          hint={word.isLoading ? 'Yuklanmoqda…' : "Aloqa qaysi ma'noga tegishli (ixtiyoriy)"}
        >
          <Select
            placeholder="Barcha ma'nolar"
            disabled={meanings.length === 0}
            options={meanings.map((m, i) => ({
              value: m.id,
              label: `${i + 1}. ${truncate(m.shortValue ?? m.value, 48)}`,
            }))}
            {...register('meaningId', { setValueAs: (v) => (v === '' ? '' : Number(v)) })}
          />
        </FormField>
      </div>

      <FormField
        label="Izoh"
        error={errors.note?.message}
        hint={`Ko'pi bilan ${NOTE_MAX} ta belgi`}
      >
        <Textarea rows={2} maxLength={NOTE_MAX} {...register('note')} />
      </FormField>

      {symmetricType && (
        <Checkbox
          label="Ikki tomonlama"
          description={`«${target}» sahifasida ham «${headword}» ko'rsatiladi (teskari aloqa qo'shiladi)`}
          {...register('symmetric')}
        />
      )}
    </>
  );
}

function truncate(s: string, n: number) {
  return s.length > n ? `${s.slice(0, n - 1)}…` : s;
}
