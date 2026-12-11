import { AlertCircle } from 'lucide-react';
import { cn } from '@/lib/cn';

/** Forma tepasidagi umumiy (server) xato bloki. `message` bo'sh bo'lsa hech narsa chizmaydi. */
export function FormAlert({ message, className }: { message?: string; className?: string }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className={cn(
        'flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive-soft px-3.5 py-3 text-sm text-destructive',
        className,
      )}
    >
      <AlertCircle className="mt-0.5 size-4 shrink-0" />
      <p className="whitespace-pre-line">{message}</p>
    </div>
  );
}
