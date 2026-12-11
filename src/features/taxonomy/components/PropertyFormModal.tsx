import { propertyHooks } from '@/api/resources';
import type { Property, PropertyCategory } from '@/api/types';
import { ResourceFormModal } from '@/components/data';
import { FormField, Input, Select, Textarea } from '@/components/ui';
import { nextPosition, toId } from '../lib/utils';
import { propertySchema, type PropertyFormValues } from '../schemas';

export interface PropertyFormModalProps {
  open: boolean;
  onClose: () => void;
  /** Tahrirlanayotgan xususiyat (`null` — yangi) */
  editing: Property | null;
  /** Tanlash mumkin bo'lgan kategoriyalar (joriy tilniki) */
  categories: PropertyCategory[];
  /** Yangi xususiyat uchun oldindan tanlangan kategoriya */
  defaultCategoryId?: number | null;
}

/** Xususiyat qo'shish/tahrirlash modali — kategoriyalar sahifasi va xususiyatlar jadvalida ishlatiladi. */
export function PropertyFormModal({
  open,
  onClose,
  editing,
  categories,
  defaultCategoryId,
}: PropertyFormModalProps) {
  const create = propertyHooks.useCreate({ silentError: true });
  const update = propertyHooks.useUpdate({ silentError: true });

  const defaults: PropertyFormValues = editing
    ? {
        categoryId: editing.categoryId,
        value: editing.value,
        description: editing.description ?? '',
      }
    : { categoryId: defaultCategoryId ?? 0, value: '', description: '' };

  return (
    <ResourceFormModal
      open={open}
      onClose={onClose}
      title={editing ? 'Xususiyatni tahrirlash' : 'Yangi xususiyat'}
      schema={propertySchema}
      defaultValues={defaults}
      submitText={editing ? 'Saqlash' : "Qo'shish"}
      onSubmit={async (v) => {
        if (editing) {
          return update.mutateAsync({ id: editing.id, data: v });
        }
        const position = await nextPosition(propertyHooks.api.list, { categoryId: v.categoryId });
        return create.mutateAsync({
          categoryId: v.categoryId,
          value: v.value,
          description: v.description,
          position,
        });
      }}
    >
      {({ register, formState: { errors } }) => (
        <>
          <FormField
            label="Kategoriya"
            required
            error={errors.categoryId?.message}
            hint={
              editing
                ? "Ma'nolarda ishlatilgan xususiyatning kategoriyasini o'zgartirib bo'lmaydi"
                : undefined
            }
          >
            <Select
              options={categories.map((c) => ({ value: c.id, label: c.title }))}
              placeholder="Kategoriyani tanlang"
              {...register('categoryId', { setValueAs: toId })}
            />
          </FormField>
          <FormField
            label="Qiymat"
            required
            error={errors.value?.message}
            hint="Masalan: plural, masculine. Kategoriya ichida takrorlanmasligi kerak"
          >
            <Input autoFocus {...register('value')} />
          </FormField>
          <FormField label="Izoh" error={errors.description?.message}>
            <Textarea rows={3} {...register('description')} />
          </FormField>
        </>
      )}
    </ResourceFormModal>
  );
}
