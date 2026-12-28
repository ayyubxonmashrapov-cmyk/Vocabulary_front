import { Controller } from 'react-hook-form';
import { dictionaryHooks } from '@/api/resources';
import type { Dictionary } from '@/api/types';
import { ResourceFormModal } from '@/components/data';
import { FormField, Input, Switch, Textarea } from '@/components/ui';
import { useLanguages } from '../hooks';
import { dictionarySchema, type DictionaryFormValues } from '../schemas';
import { IdSelectField } from './IdSelectField';

const EMPTY: DictionaryFormValues = {
  title: '',
  description: '',
  sourceLanguageId: undefined as unknown as number,
  targetLanguageId: undefined as unknown as number,
  isActive: false,
};

/** Lug'at yaratish/tahrirlash modali. */
export function DictionaryFormModal({
  open,
  onClose,
  editing,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  editing?: Dictionary | null;
  onCreated?: (d: Dictionary) => void;
}) {
  const languages = useLanguages(open);
  const create = dictionaryHooks.useCreate({ silentError: true });
  const update = dictionaryHooks.useUpdate({ silentError: true });
  const options = (languages.data?.items ?? []).map((l) => ({
    value: l.id,
    label: `${l.title} (${l.shortCode})`,
  }));
  // So'zlari bor lug'atning manba tilini backend o'zgartirishga ruxsat bermaydi (400)
  const sourceLocked = !!editing && editing.wordCount > 0;
  const langPlaceholder = languages.isLoading ? 'Yuklanmoqda…' : 'Tilni tanlang';

  return (
    <ResourceFormModal
      open={open}
      onClose={onClose}
      title={editing ? "Lug'atni tahrirlash" : "Yangi lug'at"}
      description={editing ? undefined : "Lug'at manba tildagi so'zlarni tarjima tiliga izohlaydi"}
      schema={dictionarySchema}
      defaultValues={
        editing
          ? {
              title: editing.title,
              description: editing.description ?? '',
              sourceLanguageId: editing.sourceLanguageId,
              targetLanguageId: editing.targetLanguageId,
              isActive: editing.isActive,
            }
          : EMPTY
      }
      submitText={editing ? 'Saqlash' : 'Yaratish'}
      onSubmit={async (dto) => {
        if (editing) {
          const { sourceLanguageId, ...rest } = dto;
          return update.mutateAsync({
            id: editing.id,
            data: sourceLocked ? rest : { ...rest, sourceLanguageId },
          });
        }
        const created = await create.mutateAsync(dto);
        onCreated?.(created);
        return created;
      }}
    >
      {({ register, control, formState: { errors } }) => (
        <>
          <FormField
            label="Nomi"
            required
            error={errors.title?.message}
            hint="Masalan: Inglizcha-o'zbekcha lug'at"
          >
            <Input autoFocus {...register('title')} />
          </FormField>
          <FormField label="Tavsif" error={errors.description?.message}>
            <Textarea rows={3} {...register('description')} />
          </FormField>
          <div className="grid gap-5 sm:grid-cols-2">
            {sourceLocked ? (
              <FormField
                label="Manba til"
                hint={`Lug'atda ${editing.wordCount} ta so'z bor — manba tilini o'zgartirib bo'lmaydi`}
              >
                <Input
                  readOnly
                  disabled
                  value={`${editing.sourceLanguage.title} (${editing.sourceLanguage.shortCode})`}
                />
              </FormField>
            ) : (
              <IdSelectField
                control={control}
                name="sourceLanguageId"
                label="Manba til"
                required
                error={errors.sourceLanguageId?.message}
                placeholder={langPlaceholder}
                options={options}
              />
            )}
            <IdSelectField
              control={control}
              name="targetLanguageId"
              label="Tarjima tili"
              required
              error={errors.targetLanguageId?.message}
              hint="Izohli lug'at uchun manba til bilan bir xil"
              placeholder={langPlaceholder}
              options={options}
            />
          </div>
          <Controller
            control={control}
            name="isActive"
            render={({ field }) => (
              <Switch
                checked={!!field.value}
                onCheckedChange={field.onChange}
                label="Faol"
                description="Faol lug'atlar bosh sahifada va umumiy qidiruvda ko'rinadi"
              />
            )}
          />
        </>
      )}
    </ResourceFormModal>
  );
}
