import { cn } from '@/lib/cn';
import { getPasswordStrength } from '../utils';

const TONE_BG = {
  destructive: 'bg-destructive',
  warning: 'bg-warning',
  success: 'bg-success',
} as const;

const TONE_TEXT = {
  destructive: 'text-destructive',
  warning: 'text-warning',
  success: 'text-success',
} as const;

/** Yangi parol kuchi ko'rsatkichi (4 bo'lakli chiziq + maslahat). */
export function PasswordStrength({ password, id }: { password: string; id?: string }) {
  if (!password) return null;
  const s = getPasswordStrength(password);
  const filled = Math.max(1, s.score);

  return (
    <div id={id} className="flex flex-col gap-1.5" aria-live="polite">
      <div className="flex gap-1" aria-hidden>
        {[1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className={cn(
              'h-1.5 flex-1 rounded-full transition-colors',
              i <= filled ? TONE_BG[s.tone] : 'bg-muted',
            )}
          />
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        Parol kuchi: <span className={cn('font-medium', TONE_TEXT[s.tone])}>{s.label}</span>
        {s.tips.length > 0 && s.score < 4 && (
          <>
            {' · '}
            Qo'shing: {s.tips.slice(0, 2).join(', ')}
          </>
        )}
      </p>
    </div>
  );
}
