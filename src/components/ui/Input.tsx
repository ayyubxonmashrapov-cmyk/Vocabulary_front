import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export const fieldBase =
  'w-full rounded-lg border border-input bg-surface px-3 text-sm text-foreground placeholder:text-muted-foreground/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-offset-0 focus-visible:border-ring disabled:cursor-not-allowed disabled:opacity-60 aria-[invalid=true]:border-destructive aria-[invalid=true]:focus-visible:ring-destructive/30';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Chap tomondagi ikon (masalan `<Search />`) */
  leftIcon?: ReactNode;
  /** O'ng tomondagi element (masalan parolni ko'rsatish tugmasi) */
  rightSlot?: ReactNode;
  invalid?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, leftIcon, rightSlot, invalid, type = 'text', ...props },
  ref,
) {
  const input = (
    <input
      ref={ref}
      type={type}
      aria-invalid={invalid || props['aria-invalid'] || undefined}
      className={cn(fieldBase, 'h-10', leftIcon && 'pl-9', rightSlot && 'pr-10', className)}
      {...props}
    />
  );
  if (!leftIcon && !rightSlot) return input;
  return (
    <div className="relative w-full">
      {leftIcon && (
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground [&_svg]:size-4">
          {leftIcon}
        </span>
      )}
      {input}
      {rightSlot && (
        <span className="absolute right-1 top-1/2 flex -translate-y-1/2 items-center">
          {rightSlot}
        </span>
      )}
    </div>
  );
});
