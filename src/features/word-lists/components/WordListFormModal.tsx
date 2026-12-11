import { Controller } from 'react-hook-form';
import { toast } from 'sonner';
import { ResourceFormModal } from '@/components/data';
import { FormField, Input, Switch, Textarea } from '@/components/ui';
import { useCreateWordList, useUpdateWordList } from '../api';
import { wordListSchema, type WordListFormValues } from '../schemas';
import type { WordList } from '../types';

const EMPTY: WordListFormValues = { title: '', description: '', isPublic: false };

/** Ro'yxat yaratish / tahrirlash modali. */
export function WordListFormModal({
  open,
  onClose,
  editing,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  editing?: WordList | null;
  onCreated?: (list: WordList) => void;
}) {
  const create = useCreateWordList();
  const update = useUpdateWordList();

  return (
    <ResourceFormModal
      open={open}
      onClose={onClose}
      title={editing ? "Ro'yxatni tahrirlash" : "Yangi ro'yxat"}
      description={
        editing ? undefined : "So'zlarni mavzu yoki maqsad bo'yicha guruhlang: IELTS, sayohat, ish…"
      }
      schema={wordListSchema}
      defaultValues={
        editing
          ? {
              title: editing.title,
              description: editing.description ?? '',
              isPublic: editing.isPublic,
            }
          : EMPTY
      }
      submitText={editing ? 'Saqlash' : 'Yaratish'}
      onSubmit={async (dto) => {
        if (editing) {
          await update.mutateAsync({ id: editing.id, data: dto });
          toast.success("Ro'yxat saqlandi");
          return;
        }
        const created = await create.mutateAsync(dto);
        toast.success("Ro'yxat yaratildi");
        onCreated?.(created);
      }}
    >
      {({ register, control, formState: { errors } }) => (
        <>
          <FormField label="Nomi" required error={errors.title?.message}>
            <Input
              autoFocus
              maxLength={128}
              placeholder="Masalan: IELTS so'zlari"
              {...register('title')}
            />
          </FormField>
          <FormField label="Tavsif" error={errors.description?.message}>
            <Textarea rows={3} maxLength={512} {...register('description')} />
          </FormField>
          <Controller
            control={control}
            name="isPublic"
            render={({ field }) => (
              <Switch
                checked={!!field.value}
                onCheckedChange={field.onChange}
                label="Havola orqali ulashish"
                description="Yoqilsa, havolani olgan foydalanuvchilar ro'yxatni ko'ra oladi (o'zgartira olmaydi)"
              />
            )}
          />
        </>
      )}
    </ResourceFormModal>
  );
}
