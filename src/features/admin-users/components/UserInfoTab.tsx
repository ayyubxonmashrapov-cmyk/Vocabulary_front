import { zodResolver } from '@hookform/resolvers/zod';
import { Info, Lock } from 'lucide-react';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { getErrorMessage } from '@/api/client';
import { userHooks } from '@/api/resources';
import type { User } from '@/api/types';
import { FormAlert } from '@/components/data';
import { Button, Card, CardContent, FormField, Switch } from '@/components/ui';
import { useAuth } from '@/features/auth';
import { userUpdateSchema, type UserUpdateOutput, type UserUpdateValues } from '../schemas';
import { toUpdateDto, userToFormValues } from '../user-dto';
import { UserFields } from './UserFields';
import { PasswordInput } from './UserFormModals';

/** "Ma'lumotlar" tabi: asosiy maydonlarni tahrirlash va (boshqa foydalanuvchi uchun) parolni tiklash. */
export function UserInfoTab({ user, locked }: { user: User; locked: string | null }) {
  const { user: me, hasPermission, refetchMe } = useAuth();
  const isSelf = me?.id === user.id;
  const canUpdate = hasPermission('users:update');
  const readOnly = !canUpdate || !!locked;
  const update = userHooks.useUpdate({ silentError: true, successMessage: false });

  const form = useForm<UserUpdateValues, unknown, UserUpdateOutput>({
    resolver: zodResolver(userUpdateSchema),
    defaultValues: userToFormValues(user),
  });
  const {
    register,
    control,
    reset,
    watch,
    setError,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
  } = form;
  const resetPassword = watch('resetPassword');

  // Server ma'lumoti yangilanganda formani sinxronlash
  useEffect(() => {
    reset(userToFormValues(user));
  }, [user, reset]);

  const submit = handleSubmit(async (values) => {
    const dto = toUpdateDto(values, user);
    if (!Object.keys(dto).length) {
      toast.info("O'zgarish yo'q");
      return;
    }
    try {
      await update.mutateAsync({ id: user.id, data: dto });
      toast.success(
        dto.password
          ? 'Saqlandi. Parol almashtirildi — foydalanuvchining barcha sessiyalari yakunlandi'
          : "Ma'lumotlar saqlandi",
      );
      if (isSelf) void refetchMe();
    } catch (err) {
      setError('root', { message: getErrorMessage(err) });
    }
  });

  return (
    <Card>
      <CardContent className="pt-5 sm:pt-6">
        {readOnly && (
          <div className="mb-5 flex items-start gap-2.5 rounded-lg bg-muted px-3.5 py-3 text-sm text-muted-foreground">
            <Lock className="mt-0.5 size-4 shrink-0" />
            <p>
              {locked ??
                "Tahrirlash uchun users:update ruxsati kerak. Ma'lumotlar faqat ko'rish uchun."}
            </p>
          </div>
        )}
        <form onSubmit={submit} noValidate className="flex flex-col gap-6">
          <FormAlert message={errors.root?.message} />
          <fieldset disabled={readOnly} className="flex flex-col gap-6">
            <UserFields field={(n) => ({ reg: register(n), error: errors[n]?.message })} />

            <div className="flex flex-col gap-4 rounded-xl border border-border p-4">
              <Controller
                control={control}
                name="resetPassword"
                render={({ field }) => (
                  <Switch
                    checked={!!field.value}
                    onCheckedChange={field.onChange}
                    disabled={readOnly || isSelf}
                    label="Parolni almashtirish"
                    description={
                      isSelf
                        ? undefined
                        : "Yangi parol o'rnatiladi va foydalanuvchining barcha sessiyalari yakunlanadi"
                    }
                  />
                )}
              />
              {isSelf && (
                <p className="flex items-start gap-2 text-xs text-muted-foreground">
                  <Info className="mt-0.5 size-3.5 shrink-0" />
                  <span>
                    O'z parolingizni eski parol bilan{' '}
                    <Link
                      to="/profile/security"
                      className="font-medium text-primary hover:underline"
                    >
                      Xavfsizlik
                    </Link>{' '}
                    sahifasida o'zgartiring.
                  </span>
                </p>
              )}
              {resetPassword && !isSelf && (
                <FormField
                  label="Yangi parol"
                  required
                  error={errors.password?.message}
                  hint="8–64 ta belgi"
                >
                  <PasswordInput {...register('password')} />
                </FormField>
              )}
            </div>
          </fieldset>

          {!readOnly && (
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                disabled={!isDirty || isSubmitting}
                onClick={() => reset(userToFormValues(user))}
              >
                Bekor qilish
              </Button>
              <Button type="submit" loading={isSubmitting} disabled={!isDirty}>
                Saqlash
              </Button>
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
