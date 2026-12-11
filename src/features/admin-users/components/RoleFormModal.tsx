import { roleHooks } from '@/api/resources';
import type { Role } from '@/api/types';
import { ResourceFormModal } from '@/components/data';
import { FormField, Input, Textarea } from '@/components/ui';
import { isSuperadminRole } from '../permission-utils';
import { roleSchema, type RoleFormValues } from '../schemas';

const EMPTY: RoleFormValues = { title: '', description: '' };

/** Rol yaratish/tahrirlash. superadmin rolining nomi o'zgarmaydi (faqat tavsif). */
export function RoleFormModal({
  open,
  role,
  onClose,
}: {
  open: boolean;
  role: Role | null;
  onClose: () => void;
}) {
  const create = roleHooks.useCreate({ silentError: true });
  const update = roleHooks.useUpdate({ silentError: true });
  const protectedTitle = !!role && isSuperadminRole(role);

  return (
    <ResourceFormModal
      open={open}
      onClose={onClose}
      title={role ? 'Rolni tahrirlash' : 'Yangi rol'}
      schema={roleSchema}
      defaultValues={role ? { title: role.title, description: role.description ?? '' } : EMPTY}
      submitText={role ? 'Saqlash' : 'Yaratish'}
      onSubmit={(v) => {
        if (!role) {
          return create.mutateAsync({ title: v.title, description: v.description || undefined });
        }
        return update.mutateAsync({
          id: role.id,
          data: protectedTitle
            ? { description: v.description || null }
            : { title: v.title, description: v.description || null },
        });
      }}
    >
      {({ register, formState: { errors } }) => (
        <>
          <FormField
            label="Nomi"
            required
            error={errors.title?.message}
            hint={
              protectedTitle
                ? "superadmin rolining nomini o'zgartirib bo'lmaydi"
                : 'Masalan: editor'
            }
          >
            <Input autoFocus={!protectedTitle} readOnly={protectedTitle} {...register('title')} />
          </FormField>
          <FormField label="Tavsif" error={errors.description?.message}>
            <Textarea rows={3} autoFocus={protectedTitle} {...register('description')} />
          </FormField>
        </>
      )}
    </ResourceFormModal>
  );
}
