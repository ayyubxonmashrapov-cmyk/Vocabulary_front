import { Link } from 'react-router-dom';
import { cn } from '@/lib/cn';

export function Logo({ className }: { className?: string }) {
  return (
    <Link to="/" className={cn('flex items-center gap-2.5 rounded-lg', className)}>
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary font-serif text-lg font-bold text-primary-foreground">
        L
      </span>
      <span className="font-serif text-xl font-semibold tracking-tight">Lug'at</span>
    </Link>
  );
}
