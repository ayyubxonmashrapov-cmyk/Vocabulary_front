import { wordHooks } from '@/api/resources';
import type { ID, WordDetail } from '@/api/types';
import { ResourceFormModal } from '@/components/data';
import { FormField, Input } from '@/components/ui';
import { usePartsOfSpeech } from '../hooks';
import { wordSchema } from '../schemas';
import { IdSelectField } from './IdSelectField';

export interface WordFormTarget {
  id: ID;
  value: string;
  partOfSpeechId: ID;
}

/**
 * So'z qo'shish/tahrirlash. So'z turkumlari lug'atning manba tili bo'yicha filtrlanadi.
 * `normalizedValue` serverda hosil qilinadi — yuborilmaydi.
 */
export function WordFormModal({
  open,
  onClose,
  dictionaryId,
  sourceLanguageId,
  editing,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  dictionaryId: ID;
  sourceLanguageId: ID | undefined;
  editing?: WordFormTarget | null;
  onCreated?: (word: WordDetail) => void;
}) {
  const pos = usePartsOfSpeech(open ? sourceLanguageId : undefined);
  const create = wordHooks.useCreate({ silentError: true });
  const update = wordHooks.useUpdate({ silentError: true });
  const options = (pos.data?.items ?? []).map((p) => ({
    value: p.id,
    label: p.shortTitle ? `${p.title} (${p.shortTitle})` : p.title,
  }));
  const noPos = !pos.isLoading && !!pos.data && options.length === 0;

  return (
    <ResourceFormModal
      open={open}
      onClose={onClose}
      title={editing ? "So'zni tahrirlash" : "So'z qo'shish"}
      schema={wordSchema}
      defaultValues={
        editing
          ? { value: editing.value, partOfSpeechId: editing.partOfSpeechId }
          : { value: '', partOfSpeechId: undefined as unknown as number }
      }
      submitText={editing ? 'Saqlash' : "Qo'shish"}
      onSubmit={async (dto) => {
        if (editing) return update.mutateAsync({ id: editing.id, data: dto });
        const created = await create.mutateAsync({ ...dto, dictionaryId });
        onCreated?.(created);
        return created;
      }}
    >
      {({ register, control, formState: { errors } }) => (
        <>
          <FormField label="So'z" required error={errors.value?.message}>
            <Input
              autoFocus
              autoComplete="off"
              className="font-serif text-base"
              {...register('value')}
            />
          </FormField>
          <IdSelectField
            control={control}
            name="partOfSpeechId"
            label="So'z turkumi"
            required
            error={errors.partOfSpeechId?.message}
            hint={
              noPos
                ? "Manba til uchun so'z turkumlari kiritilmagan. Avval ularni admin bo'limida qo'shing"
                : undefined
            }
            placeholder={!sourceLanguageId || pos.isLoading ? 'Yuklanmoqda…' : 'Turkumni tanlang'}
            options={options}
          />
        </>
      )}
    </ResourceFormModal>
  );
}
