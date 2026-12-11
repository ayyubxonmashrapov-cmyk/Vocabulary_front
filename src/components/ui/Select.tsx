import { ChevronDown } from 'lucide-react';
import { forwardRef, type SelectHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';
import { fieldBase } from './Input';

export interface SelectOption {
  value: string | number;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  /** Variantlar ro'yxati (yoki `children` sifatida <option> lar bering) */
  options?: SelectOption[];
  /** Bo'sh qiymatli birinchi variant, masalan "Tilni tanlang" */
  placeholder?: string;
  invalid?: boolean;
}

/**
 * Native `<select>` — react-hook-form bilan `register` orqali ishlaydi.
 * Raqamli id uchun: `register('languageId', { setValueAs: (v) => (v === '' ? undefined : Number(v)) })`
 */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { className, options, placeholder, invalid, children, ...props },
  ref,
) {
  return (
    <div className="relative w-full">
      <select
        ref={ref}
        aria-invalid={invalid || props['aria-invalid'] || undefined}
        className={cn(fieldBase, 'h-10 cursor-pointer appearance-none pr-9', className)}
        {...props}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options?.map((o) => (
          <option key={o.value} value={o.value} disabled={o.disabled}>
            {o.label}
          </option>
        ))}
        {children}
      </select>
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
      />
    </div>
  );
});
