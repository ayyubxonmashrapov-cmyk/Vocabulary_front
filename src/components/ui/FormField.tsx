import { cloneElement, isValidElement, useId, type ReactElement, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Label } from './Label';

export interface FormFieldProps {
  label?: ReactNode;
  /** Xato matni — odatda `errors.field?.message` */
  error?: string;
  hint?: ReactNode;
  required?: boolean;
  className?: string;
  /** Bitta input elementi: unga `id`, `aria-invalid`, `aria-describedby` avtomatik qo'shiladi */
  children: ReactNode;
  /** Agar child'ning o'z `id`si bo'lsa */
  htmlFor?: string;
}

/**
 * Label + input + xato/izoh.
 * @example
 * <FormField label="Nomi" required error={errors.title?.message}>
 *   <Input {...register('title')} />
 * </FormField>
 */
export function FormField({
  label,
  error,
  hint,
  required,
  className,
  children,
  htmlFor,
}: FormFieldProps) {
  const autoId = useId();
  const child = isValidElement(children)
    ? (children as ReactElement<Record<string, unknown>>)
    : null;
  const id = htmlFor ?? (child?.props.id as string | undefined) ?? autoId;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(' ');

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <Label htmlFor={id} required={required}>
          {label}
        </Label>
      )}
      {child
        ? cloneElement(child, {
            id,
            'aria-invalid': error ? true : undefined,
            'aria-describedby': describedBy || undefined,
          })
        : children}
      {hint && !error && (
        <p id={hintId} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
