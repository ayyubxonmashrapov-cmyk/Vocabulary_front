import { zodResolver } from '@hookform/resolvers/zod';
import { UserPlus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { getErrorMessage } from '@/api/client';
import { Button, FormField, Input, Select } from '@/components/ui';
import { FormAlert } from '@/components/data/FormAlert';
import { toDateInputValue } from '@/lib/format';
import { safeNext } from '../next';
import { signupSchema, type SignupOutput, type SignupValues } from '../schemas';
import { useAuth } from '../useAuth';

export default function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [sp] = useSearchParams();
  const next = safeNext(sp.get('next'));

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignupValues, unknown, SignupOutput>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      username: '',
      firstName: '',
      lastName: '',
      gender: undefined,
      birthDate: '',
      phoneNumber: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = handleSubmit(async ({ confirmPassword: _c, ...dto }) => {
    try {
      await signup(dto);
      toast.success("Ro'yxatdan muvaffaqiyatli o'tdingiz");
      navigate(next, { replace: true });
    } catch (err) {
      setError('root', { message: getErrorMessage(err) });
    }
  });

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Hisob yaratish</h1>
      <p className="mt-1.5 text-sm text-muted-foreground">Bir necha daqiqada ro'yxatdan o'ting</p>

      <form onSubmit={onSubmit} noValidate className="mt-8 flex flex-col gap-5">
        <FormAlert message={errors.root?.message} />
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField label="Ism" required error={errors.firstName?.message}>
            <Input autoComplete="given-name" autoFocus {...register('firstName')} />
          </FormField>
          <FormField label="Familiya" required error={errors.lastName?.message}>
            <Input autoComplete="family-name" {...register('lastName')} />
          </FormField>
        </div>
        <FormField
          label="Username"
          required
          error={errors.username?.message}
          hint="Kichik lotin harflari, raqamlar, '_' va '.' (3–64 belgi)"
        >
          <Input autoComplete="username" autoCapitalize="none" {...register('username')} />
        </FormField>
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField label="Jins" required error={errors.gender?.message}>
            <Select
              placeholder="Tanlang"
              options={[
                { value: 'male', label: 'Erkak' },
                { value: 'female', label: 'Ayol' },
              ]}
              {...register('gender')}
            />
          </FormField>
          <FormField label="Tug'ilgan sana" required error={errors.birthDate?.message}>
            <Input type="date" max={toDateInputValue(new Date())} {...register('birthDate')} />
          </FormField>
        </div>
        <FormField label="Telefon raqami" error={errors.phoneNumber?.message} hint="Ixtiyoriy">
          <Input
            type="tel"
            autoComplete="tel"
            placeholder="+998 90 123 45 67"
            {...register('phoneNumber')}
          />
        </FormField>
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField label="Parol" required error={errors.password?.message}>
            <Input type="password" autoComplete="new-password" {...register('password')} />
          </FormField>
          <FormField label="Parolni takrorlang" required error={errors.confirmPassword?.message}>
            <Input type="password" autoComplete="new-password" {...register('confirmPassword')} />
          </FormField>
        </div>
        <Button type="submit" size="lg" loading={isSubmitting} className="mt-1 w-full">
          {!isSubmitting && <UserPlus />}
          Ro'yxatdan o'tish
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-muted-foreground">
        Hisobingiz bormi?{' '}
        <Link
          to={`/login${sp.get('next') ? `?next=${encodeURIComponent(next)}` : ''}`}
          className="font-medium text-primary hover:underline"
        >
          Kirish
        </Link>
      </p>
    </div>
  );
}
