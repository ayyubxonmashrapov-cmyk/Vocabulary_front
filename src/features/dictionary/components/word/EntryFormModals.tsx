import { exampleHooks, meaningHooks, pronunciationHooks } from '@/api/resources';
import type {
  CreateMeaningDto,
  CreatePronunciationDto,
  Example,
  ID,
  Pronunciation,
  WordDetail,
} from '@/api/types';
import { CEFR_LEVELS } from '@/api/types';
import { ResourceFormModal } from '@/components/data';
import { FormField, Input, Select, Textarea } from '@/components/ui';
import { CEFR_LABELS } from '../../constants';
import { usePronunciationCategories } from '../../hooks';
import {
  exampleSchema,
  meaningSchema,
  pronunciationSchema,
  type MeaningFormOutput,
} from '../../schemas';
import { IdSelectField } from '../IdSelectField';

type WordMeaning = WordDetail['meanings'][number];

const CEFR_OPTIONS = CEFR_LEVELS.map((l) => ({ value: l, label: CEFR_LABELS[l] }));

/* ------------------------------------------------------------------ */
/* Ma'no                                                               */
/* ------------------------------------------------------------------ */

export function MeaningFormModal({
  open,
  onClose,
  wordId,
  editing,
  nextPosition,
}: {
  open: boolean;
  onClose: () => void;
  wordId: ID;
  editing: WordMeaning | null;
  /** Yangi ma'no uchun `position` (oxiriga qo'shiladi) */
  nextPosition: number;
}) {
  const create = meaningHooks.useCreate({ silentError: true });
  const update = meaningHooks.useUpdate({ silentError: true });

  const submit = (out: MeaningFormOutput) => {
    // Tozalangan ixtiyoriy maydonlar `null` bo'lib ketadi (ustun tozalanadi)
    if (editing) return update.mutateAsync({ id: editing.id, data: out });
    const dto: CreateMeaningDto = { ...out, wordId, position: nextPosition };
    return create.mutateAsync(dto);
  };

  return (
    <ResourceFormModal
      open={open}
      onClose={onClose}
      size="lg"
      title={editing ? "Ma'noni tahrirlash" : "Ma'no qo'shish"}
      schema={meaningSchema}
      defaultValues={{
        shortValue: editing?.shortValue ?? '',
        value: editing?.value ?? '',
        notes: editing?.notes ?? '',
        cefrLevel: editing?.cefrLevel ?? '',
      }}
      submitText={editing ? 'Saqlash' : "Qo'shish"}
      onSubmit={submit}
    >
      {({ register, formState: { errors } }) => (
        <>
          <div className="grid gap-5 sm:grid-cols-[1fr_12rem]">
            <FormField
              label="Qisqa tarjima"
              error={errors.shortValue?.message}
              hint="Bir-ikki so'zli tarjima, masalan: kitob"
            >
              <Input autoFocus autoComplete="off" {...register('shortValue')} />
            </FormField>
            <FormField label="CEFR darajasi" error={errors.cefrLevel?.message}>
              <Select
                placeholder="Belgilanmagan"
                options={CEFR_OPTIONS}
                {...register('cefrLevel')}
              />
            </FormField>
          </div>
          <FormField label="Ma'nosi (izoh)" required error={errors.value?.message}>
            <Textarea rows={3} {...register('value')} />
          </FormField>
          <FormField
            label="Qo'shimcha izoh"
            error={errors.notes?.message}
            hint="Qo'llanish xususiyatlari, uslub va h.k."
          >
            <Textarea rows={2} {...register('notes')} />
          </FormField>
        </>
      )}
    </ResourceFormModal>
  );
}

/* ------------------------------------------------------------------ */
/* Misol                                                               */
/* ------------------------------------------------------------------ */

export function ExampleFormModal({
  open,
  onClose,
  meaningId,
  editing,
}: {
  open: boolean;
  onClose: () => void;
  meaningId: ID | null;
  editing: Example | null;
}) {
  const create = exampleHooks.useCreate({ silentError: true });
  const update = exampleHooks.useUpdate({ silentError: true });

  return (
    <ResourceFormModal
      open={open}
      onClose={onClose}
      title={editing ? 'Misolni tahrirlash' : "Misol qo'shish"}
      schema={exampleSchema}
      defaultValues={{ value: editing?.value ?? '', usage: editing?.usage ?? '' }}
      submitText={editing ? 'Saqlash' : "Qo'shish"}
      onSubmit={(dto) =>
        editing
          ? update.mutateAsync({ id: editing.id, data: dto })
          : create.mutateAsync({ ...dto, meaningId: meaningId as ID })
      }
    >
      {({ register, formState: { errors } }) => (
        <>
          <FormField
            label="Misol"
            required
            error={errors.value?.message}
            hint="Manba tildagi gap, masalan: I am reading a book."
          >
            <Textarea autoFocus rows={2} className="font-serif text-base" {...register('value')} />
          </FormField>
          <FormField
            label="Tarjimasi / izohi"
            required
            error={errors.usage?.message}
            hint="Masalan: Men kitob o'qiyapman."
          >
            <Textarea rows={2} {...register('usage')} />
          </FormField>
        </>
      )}
    </ResourceFormModal>
  );
}

/* ------------------------------------------------------------------ */
/* Talaffuz                                                            */
/* ------------------------------------------------------------------ */

export function PronunciationFormModal({
  open,
  onClose,
  wordId,
  sourceLanguageId,
  editing,
}: {
  open: boolean;
  onClose: () => void;
  wordId: ID;
  sourceLanguageId: ID | undefined;
  editing: Pronunciation | null;
}) {
  const categories = usePronunciationCategories(open ? sourceLanguageId : undefined);
  const create = pronunciationHooks.useCreate({ silentError: true });
  const update = pronunciationHooks.useUpdate({ silentError: true });
  const options = (categories.data?.items ?? []).map((c) => ({ value: c.id, label: c.title }));
  const loading = !sourceLanguageId || categories.isLoading;
  const none = !loading && options.length === 0;

  return (
    <ResourceFormModal
      open={open}
      onClose={onClose}
      title={editing ? 'Talaffuzni tahrirlash' : "Talaffuz qo'shish"}
      schema={pronunciationSchema}
      defaultValues={{
        categoryId: editing?.categoryId ?? (undefined as unknown as number),
        value: editing?.value ?? '',
        audio: editing?.audio ?? '',
      }}
      submitText={editing ? 'Saqlash' : "Qo'shish"}
      onSubmit={(out) => {
        if (editing) {
          return update.mutateAsync({ id: editing.id, data: out });
        }
        const dto: CreatePronunciationDto = { ...out, wordId };
        return create.mutateAsync(dto);
      }}
    >
      {({ register, control, formState: { errors } }) => (
        <>
          <IdSelectField
            control={control}
            name="categoryId"
            label="Kategoriya"
            required
            error={errors.categoryId?.message}
            hint={
              none
                ? "Manba til uchun talaffuz kategoriyalari kiritilmagan (masalan: UK, US). Avval ularni admin bo'limida qo'shing"
                : 'Masalan: Britancha, Amerikacha'
            }
            placeholder={loading ? 'Yuklanmoqda…' : 'Kategoriyani tanlang'}
            options={options}
          />
          <FormField
            label="Talaffuz"
            required
            error={errors.value?.message}
            hint="IPA yoki transkripsiya, masalan: /bʊk/"
          >
            <Input autoComplete="off" className="font-serif text-base" {...register('value')} />
          </FormField>
          <FormField
            label="Audio havola"
            error={errors.audio?.message}
            hint="Ixtiyoriy: https://… yoki /uploads/… yo'li"
          >
            <Input inputMode="url" autoComplete="off" {...register('audio')} />
          </FormField>
        </>
      )}
    </ResourceFormModal>
  );
}
