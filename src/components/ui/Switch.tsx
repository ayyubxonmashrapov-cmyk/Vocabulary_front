import { forwardRef, useId, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface SwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label?: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
  id?: string;
  className?: string;
}

/**
 * Boshqariladigan (controlled) switch. react-hook-form bilan `Controller` orqali:
 * @example
 * <Controller control={control} name="isActive" render={({ field }) => (
 *   <Switch checked={!!field.value} onCheckedChange={field.onChange} label="Faol" />
 * )} />
 */
export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(function Switch(
  { checked, onCheckedChange, label, description, disabled, id, className },
  ref,
) {
  const autoId = useId();
  const switchId = id ?? autoId;
  return (
    <div className={cn('flex items-start gap-3', className)}>
      <button
        ref={ref}
        id={switchId}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onCheckedChange(!checked)}
        className={cn(
          'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50',
          checked ? 'bg-primary' : 'bg-input',
        )}
      >
        <span
          className={cn(
            'inline-block size-5 rounded-full bg-white shadow-soft transition-transform',
            checked ? 'translate-x-[22px]' : 'translate-x-0.5',
          )}
        />
      </button>
      {(label || description) && (
        <label htmlFor={switchId} className="cursor-pointer select-none text-sm leading-tight">
          {label && <span className="font-medium text-foreground">{label}</span>}
          {description && <span className="mt-1 block text-muted-foreground">{description}</span>}
        </label>
      )}
    </div>
  );
});
