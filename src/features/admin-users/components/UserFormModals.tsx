import { Eye, EyeOff } from 'lucide-react';
import { forwardRef, useState, type ComponentProps } from 'react';
import { Controller } from 'react-hook-form';
import { toast } from 'sonner';
import { userHooks } from '@/api/resources';
import type { User } from '@/api/types';
import { ResourceFormModal } from '@/components/data';
import { Button, FormField, Input, Label } from '@/components/ui';
import { useAuth } from '@/features/auth';
import { fullName } from '@/lib/format';
import {
  userCreateSchema,
  userUpdateSchema,
  type UserCreateValues,
  type UserUpdateValues,
} from '../schemas';
import { toCreateDto, toUpdateDto, userToFormValues } from '../user-dto';
import { RoleMultiSelect } from './RoleMultiSelect';
import { UserFields } from './UserFields';

const EMPTY: UserCreateValues = {
  username: '',
  firstName: '',
  lastName: '',
  gender: '' as UserCreateValues['gender'],
  birthDate: '',
  phoneNumber: '',
  profileImage: '',
  password: '',
  roleIds: [],
};

const EMPTY_EDIT: UserUpdateValues = {
  username: '',
  firstName: '',
  lastName: '',
  gender: '' as UserUpdateValues['gender'],
  birthDate: '',
  phoneNumber: '',
  profileImage: '',
  resetPassword: false,
  password: '',
};

/** Ko'rsatish/yashirish tugmali parol maydoni. */
export const PasswordInput = forwardRef<HTMLInputElement, ComponentProps<typeof Input>>(
  function PasswordInput(props, ref) {
    const [show, setShow] = useState(false);
    return (
      <Input
        {...props}
        ref={ref}
        type={show ? 'text' : 'password'}
        autoComplete="new-password"
        rightSlot={
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? 'Parolni yashirish' : "Parolni ko'rsatish"}
          >
            {show ? <EyeOff /> : <Eye />}
          </Button>
        }
      />
    );
  },
);

/** Yangi foydalanuvchi yaratish (rollar bilan). */
export function CreateUserModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const create = userHooks.useCreate({ silentError: true });
  const { hasPermission } = useAuth();
  const canAssignRoles = hasPermission(['user-roles:create', 'user-roles:delete'], 'all');

  return (
    <ResourceFormModal
      open={open}
      onClose={onClose}
      size="lg"
      title="Yangi foydalanuvchi"
      description="Foydalanuvchi shu username va parol bilan tizimga kira oladi"
      schema={userCreateSchema}
      defaultValues={EMPTY}
      submitText="Yaratish"
      onSubmit={(v) => create.mutateAsync(toCreateDto(v))}
    >
      {({ register, control, formState: { errors } }) => (
        <>
          <UserFields autoFocus field={(n) => ({ reg: register(n), error: errors[n]?.message })} />
          <FormField label="Parol" required error={errors.password?.message} hint="8–64 ta belgi">
            <PasswordInput {...register('password')} />
          </FormField>
          {canAssignRoles ? (
            <div className="flex flex-col gap-1.5">
              <Label>Rollar</Label>
              <Controller
                control={control}
                name="roleIds"
                render={({ field }) => (
                  <RoleMultiSelect value={field.value} onChange={field.onChange} />
                )}
              />
              <p className="text-xs text-muted-foreground">
                O'zingizda yo'q ruxsatlarga ega rolni bera olmaysiz
              </p>
            </div>
          ) : (
            <p className="rounded-lg bg-muted px-3 py-2.5 text-xs text-muted-foreground">
              Rol biriktirish uchun <code>user-roles:create</code> va <code>user-roles:delete</code>{' '}
              ruxsatlari kerak.
            </p>
          )}
        </>
      )}
    </ResourceFormModal>
  );
}

/** Ro'yxatdan tezkor tahrirlash (asosiy maydonlar; parol va rollar — foydalanuvchi sahifasida). */
export function EditUserModal({ user, onClose }: { user: User | null; onClose: () => void }) {
  const update = userHooks.useUpdate({ silentError: true });
  const { user: me, refetchMe } = useAuth();

  return (
    <ResourceFormModal
      open={!!user}
      onClose={onClose}
      size="lg"
      title="Foydalanuvchini tahrirlash"
      description={user ? `${fullName(user)} · @${user.username}` : undefined}
      schema={userUpdateSchema}
      defaultValues={user ? userToFormValues(user) : EMPTY_EDIT}
      onSubmit={async (v) => {
        if (!user) return;
        const dto = toUpdateDto(v, user);
        if (!Object.keys(dto).length) {
          toast.info("O'zgarish yo'q");
          return;
        }
        await update.mutateAsync({ id: user.id, data: dto });
        if (me?.id === user.id) void refetchMe();
      }}
    >
      {({ register, formState: { errors } }) => (
        <UserFields field={(n) => ({ reg: register(n), error: errors[n]?.message })} />
      )}
    </ResourceFormModal>
  );
}
