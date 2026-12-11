import type { UseFormRegisterReturn } from 'react-hook-form';
import { GENDER_LABELS, type Gender } from '@/api/types';
import { FormField, Input, Select } from '@/components/ui';
import { toDateInputValue } from '@/lib/format';

export type UserBaseField =
  'username' | 'firstName' | 'lastName' | 'gender' | 'birthDate' | 'phoneNumber' | 'profileImage';

/** Har bir maydon uchun `register(name)` natijasi va xato matni. */
export type UserFieldBinder = (name: UserBaseField) => {
  reg: UseFormRegisterReturn;
  error?: string;
};

const GENDER_OPTIONS = (Object.keys(GENDER_LABELS) as Gender[]).map((g) => ({
  value: g,
  label: GENDER_LABELS[g],
}));

/**
 * Foydalanuvchi formasining umumiy maydonlari (yaratish modali va tahrirlash sahifasi).
 * @example <UserFields field={(n) => ({ reg: register(n), error: errors[n]?.message })} />
 */
export function UserFields({ field, autoFocus }: { field: UserFieldBinder; autoFocus?: boolean }) {
  const f = field;
  const today = toDateInputValue(new Date());

  return (
    <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
      <FormField label="Ism" required error={f('firstName').error}>
        <Input autoFocus={autoFocus} autoComplete="off" {...f('firstName').reg} />
      </FormField>
      <FormField label="Familiya" required error={f('lastName').error}>
        <Input autoComplete="off" {...f('lastName').reg} />
      </FormField>
      <FormField
        label="Username"
        required
        error={f('username').error}
        hint="Kichik harflar, raqamlar, '_' va '.'"
        className="sm:col-span-2"
      >
        <Input
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          leftIcon={<span className="text-sm">@</span>}
          {...f('username').reg}
        />
      </FormField>
      <FormField label="Jinsi" required error={f('gender').error}>
        <Select placeholder="Tanlang" options={GENDER_OPTIONS} {...f('gender').reg} />
      </FormField>
      <FormField label="Tug'ilgan sana" required error={f('birthDate').error}>
        <Input type="date" max={today} {...f('birthDate').reg} />
      </FormField>
      <FormField
        label="Telefon raqami"
        error={f('phoneNumber').error}
        hint="Ixtiyoriy, masalan: +998901234567"
      >
        <Input type="tel" inputMode="tel" autoComplete="off" {...f('phoneNumber').reg} />
      </FormField>
      <FormField
        label="Profil rasmi (URL)"
        error={f('profileImage').error}
        hint="Ixtiyoriy. Rasmni foydalanuvchi o'zi profilidan yuklay oladi"
      >
        <Input
          inputMode="url"
          autoComplete="off"
          placeholder="https://…"
          {...f('profileImage').reg}
        />
      </FormField>
    </div>
  );
}
