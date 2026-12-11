import { zodResolver } from '@hookform/resolvers/zod';
import { KeyRound, MonitorSmartphone, ShieldCheck } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { getErrorMessage } from '@/api/client';
import { FormAlert } from '@/components/data';
import {
  Button,
  buttonVariants,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  FormField,
  PageHeader,
} from '@/components/ui';
import { AccountTabs } from '../components/AccountTabs';
import { PasswordInput } from '../components/PasswordInput';
import { PasswordStrength } from '../components/PasswordStrength';
import { useChangePassword } from '../hooks';
import { passwordSchema } from '../schemas';

const EMPTY = { oldPassword: '', newPassword: '', confirmPassword: '' };

export default function SecurityPage() {
  const change = useChangePassword();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(passwordSchema), defaultValues: EMPTY });

  const newPassword = watch('newPassword');

  const onSubmit = handleSubmit(async ({ oldPassword, newPassword }) => {
    try {
      await change.mutateAsync({ oldPassword, newPassword });
      reset(EMPTY);
    } catch (err) {
      const message = getErrorMessage(err);
      if (/eski parol/i.test(message) && /noto'g'ri/i.test(message)) {
        setError('oldPassword', { message }, { shouldFocus: true });
      } else {
        setError('root', { message });
      }
    }
  });

  return (
    <>
      <PageHeader
        title="Xavfsizlik"
        description="Parolingizni o'zgartiring va hisobingizni himoya qiling"
      />
      <AccountTabs />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,320px)]">
        <Card>
          <form onSubmit={onSubmit} noValidate aria-labelledby="password-form-title">
            <CardHeader>
              <CardTitle id="password-form-title">Parolni o'zgartirish</CardTitle>
              <CardDescription>
                Parol o'zgargach, boshqa qurilmalardagi barcha sessiyalar yakunlanadi
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
              <FormAlert message={errors.root?.message} />
              <FormField label="Joriy parol" required error={errors.oldPassword?.message}>
                <PasswordInput autoComplete="current-password" {...register('oldPassword')} />
              </FormField>
              <div className="flex flex-col gap-2">
                <FormField
                  label="Yangi parol"
                  required
                  error={errors.newPassword?.message}
                  hint="8–64 belgi, eski paroldan farq qilsin"
                >
                  <PasswordInput autoComplete="new-password" {...register('newPassword')} />
                </FormField>
                <PasswordStrength password={newPassword} />
              </div>
              <FormField
                label="Yangi parolni takrorlang"
                required
                error={errors.confirmPassword?.message}
              >
                <PasswordInput autoComplete="new-password" {...register('confirmPassword')} />
              </FormField>
            </CardContent>
            <CardFooter>
              <Button type="submit" loading={isSubmitting} className="w-full sm:w-auto">
                {!isSubmitting && <KeyRound />}
                Parolni yangilash
              </Button>
            </CardFooter>
          </form>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-success" aria-hidden />
              Maslahatlar
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <ul className="flex list-disc flex-col gap-2 pl-5 text-sm text-muted-foreground">
              <li>Kamida 12 belgidan iborat parol tanlang.</li>
              <li>Katta-kichik harflar, raqam va maxsus belgilarni aralashtiring.</li>
              <li>Boshqa saytlarda ishlatgan parolingizni takrorlamang.</li>
            </ul>
            <Link
              to="/profile/sessions"
              className={buttonVariants({ variant: 'outline', className: 'w-full' })}
            >
              <MonitorSmartphone />
              Faol sessiyalarni ko'rish
            </Link>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
