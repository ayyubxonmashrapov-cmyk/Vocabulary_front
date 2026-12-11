import { zodResolver } from '@hookform/resolvers/zod';
import { AtSign, RotateCcw, Save } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { getErrorMessage, getErrorStatus } from '@/api/client';
import { GENDER_LABELS, type Gender, type UpdateMeDto, type User } from '@/api/types';
import { FormAlert } from '@/components/data';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  FormField,
  Input,
  Select,
} from '@/components/ui';
import { toDateInputValue } from '@/lib/format';
import { useUpdateMe } from '../hooks';
import { normalizePhone, profileSchema, type ProfileFormValues } from '../schemas';

const GENDER_OPTIONS = (Object.keys(GENDER_LABELS) as Gender[]).map((g) => ({
  value: g,
  label: GENDER_LABELS[g],
}));

function toFormValues(user: User): ProfileFormValues {
  return {
    username: user.username,
    firstName: user.firstName,
    lastName: user.lastName,
    gender: user.gender,
    birthDate: toDateInputValue(user.birthDate),
    phoneNumber: user.phoneNumber ?? '',
  };
}

/** Shaxsiy ma'lumotlarni tahrirlash formasi — serverga faqat o'zgargan maydonlar yuboriladi. */
export function ProfileForm({ user }: { user: User }) {
  const update = useUpdateMe();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty, isSubmitting },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: toFormValues(user),
  });

  // Saqlangandan (yoki boshqa joyda yangilangandan) keyin formani server holatiga tenglash
  useEffect(() => {
    reset(toFormValues(user));
  }, [user, reset]);

  const onSubmit = handleSubmit(async (values) => {
    const initial = toFormValues(user);
    const initialPhone = normalizePhone(initial.phoneNumber ?? '');
    const payload: UpdateMeDto = {};
    if (values.username !== initial.username) payload.username = values.username;
    if (values.firstName !== initial.firstName) payload.firstName = values.firstName;
    if (values.lastName !== initial.lastName) payload.lastName = values.lastName;
    if (values.gender !== initial.gender) payload.gender = values.gender;
    if (values.birthDate !== initial.birthDate) payload.birthDate = values.birthDate;
    if (values.phoneNumber !== initialPhone) payload.phoneNumber = values.phoneNumber || null;

    if (Object.keys(payload).length === 0) {
      reset(initial);
      toast.info("Hech narsa o'zgarmadi");
      return;
    }

    try {
      await update.mutateAsync(payload);
    } catch (err) {
      if (getErrorStatus(err) === 409) {
        setError(
          'username',
          { message: 'Bu username band. Boshqasini tanlang' },
          { shouldFocus: true },
        );
      } else {
        setError('root', { message: getErrorMessage(err) });
      }
    }
  });

  return (
    <Card>
      <form onSubmit={onSubmit} noValidate aria-labelledby="profile-form-title">
        <CardHeader>
          <CardTitle id="profile-form-title">Shaxsiy ma'lumotlar</CardTitle>
          <CardDescription>Ism, username va boshqa ma'lumotlaringizni yangilang</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <FormAlert message={errors.root?.message} />
          <FormField
            label="Username"
            required
            error={errors.username?.message}
            hint="3–64 belgi: kichik lotin harflari, raqamlar, '_' va '.'"
          >
            <Input
              leftIcon={<AtSign />}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              className="font-mono"
              {...register('username')}
            />
          </FormField>
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField label="Ism" required error={errors.firstName?.message}>
              <Input autoComplete="given-name" {...register('firstName')} />
            </FormField>
            <FormField label="Familiya" required error={errors.lastName?.message}>
              <Input autoComplete="family-name" {...register('lastName')} />
            </FormField>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField label="Jinsi" required error={errors.gender?.message}>
              <Select options={GENDER_OPTIONS} {...register('gender')} />
            </FormField>
            <FormField label="Tug'ilgan sana" required error={errors.birthDate?.message}>
              <Input
                type="date"
                autoComplete="bday"
                max={toDateInputValue(new Date())}
                {...register('birthDate')}
              />
            </FormField>
          </div>
          <FormField
            label="Telefon raqami"
            error={errors.phoneNumber?.message}
            hint="Masalan: +998901234567. Bo'sh qoldirsangiz raqam o'chiriladi"
          >
            <Input type="tel" inputMode="tel" autoComplete="tel" {...register('phoneNumber')} />
          </FormField>
        </CardContent>
        <CardFooter className="flex-wrap">
          <Button
            variant="ghost"
            onClick={() => reset(toFormValues(user))}
            disabled={!isDirty || isSubmitting}
          >
            <RotateCcw />
            Bekor qilish
          </Button>
          <Button type="submit" loading={isSubmitting} disabled={!isDirty}>
            {!isSubmitting && <Save />}
            Saqlash
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
