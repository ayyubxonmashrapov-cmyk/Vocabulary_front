import type { ReactNode } from 'react';
import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form';
import { FormField, Select, type SelectOption } from '@/components/ui';

/**
 * Raqamli id uchun boshqariladigan select (Controller orqali). Variantlar
 * kechikib yuklansa ham tanlangan qiymat to'g'ri ko'rinadi.
 */
export function IdSelectField<T extends FieldValues, TOut = T>({
  control,
  name,
  label,
  options,
  placeholder,
  required,
  hint,
  error,
  disabled,
  autoFocus,
}: {
  control: Control<T, unknown, TOut>;
  name: Path<T>;
  label: ReactNode;
  options: SelectOption[];
  placeholder: string;
  required?: boolean;
  hint?: ReactNode;
  error?: string;
  disabled?: boolean;
  autoFocus?: boolean;
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <FormField label={label} required={required} hint={hint} error={error}>
          <Select
            ref={field.ref}
            name={field.name}
            value={field.value === undefined || field.value === null ? '' : String(field.value)}
            onChange={(e) =>
              field.onChange(e.target.value === '' ? undefined : Number(e.target.value))
            }
            onBlur={field.onBlur}
            placeholder={placeholder}
            options={options}
            disabled={disabled}
            autoFocus={autoFocus}
          />
        </FormField>
      )}
    />
  );
}
