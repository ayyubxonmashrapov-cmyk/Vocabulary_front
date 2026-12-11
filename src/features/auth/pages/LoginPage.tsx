import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { getErrorMessage } from '@/api/client';
import { Button, FormField, Input } from '@/components/ui';
import { FormAlert } from '@/components/data/FormAlert';
import { safeNext } from '../next';
import { signinSchema, type SigninValues } from '../schemas';
import { useAuth } from '../useAuth';

export default function LoginPage() {
  const { signin } = useAuth();
  const navigate = useNavigate();
  const [sp] = useSearchParams();
  const next = safeNext(sp.get('next'));
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SigninValues>({
    resolver: zodResolver(signinSchema),
    defaultValues: { username: '', password: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await signin(values);
      navigate(next, { replace: true });
    } catch (err) {
      setError('root', { message: getErrorMessage(err) });
    }
  });

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Xush kelibsiz</h1>
      <p className="mt-1.5 text-sm text-muted-foreground">Davom etish uchun hisobingizga kiring</p>

      <form onSubmit={onSubmit} noValidate className="mt-8 flex flex-col gap-5">
        <FormAlert message={errors.root?.message} />
        <FormField label="Username" error={errors.username?.message}>
          <Input
            autoComplete="username"
            autoCapitalize="none"
            autoFocus
            {...register('username')}
          />
        </FormField>
        <FormField label="Parol" error={errors.password?.message}>
          <Input
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            {...register('password')}
            rightSlot={
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Parolni yashirish' : "Parolni ko'rsatish"}
              >
                {showPassword ? <EyeOff /> : <Eye />}
              </Button>
            }
          />
        </FormField>
        <Button type="submit" size="lg" loading={isSubmitting} className="mt-1 w-full">
          {!isSubmitting && <LogIn />}
          Kirish
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-muted-foreground">
        Hisobingiz yo'qmi?{' '}
        <Link
          to={`/signup${sp.get('next') ? `?next=${encodeURIComponent(next)}` : ''}`}
          className="font-medium text-primary hover:underline"
        >
          Ro'yxatdan o'ting
        </Link>
      </p>
    </div>
  );
}
