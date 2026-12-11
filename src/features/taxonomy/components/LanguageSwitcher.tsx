import { Globe, Languages } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  buttonVariants,
  Card,
  EmptyState,
  ErrorState,
  PageLoader,
  Select,
  Skeleton,
} from '@/components/ui';
import { Can } from '@/features/auth/guards';
import { cn } from '@/lib/cn';
import type { LanguageScope } from '../hooks/useLanguageScope';

/**
 * Taksonomiya sahifalari tepasidagi til tanlagich. Tanlov `?languageId=` da saqlanadi.
 */
export function LanguageSwitcher({
  scope,
  className,
}: {
  scope: LanguageScope;
  className?: string;
}) {
  return (
    <div className={cn('flex w-full items-center gap-2 sm:w-auto', className)}>
      <span className="flex shrink-0 items-center gap-1.5 text-sm font-medium text-muted-foreground">
        <Globe className="size-4" aria-hidden />
        Til
      </span>
      {scope.isLoading ? (
        <Skeleton className="h-10 w-full sm:w-56" />
      ) : (
        <div className="w-full sm:w-56">
          <Select
            aria-label="Tilni tanlash"
            value={scope.languageId ?? ''}
            disabled={scope.languages.length === 0}
            onChange={(e) => e.target.value && scope.setLanguageId(Number(e.target.value))}
            options={scope.languages.map((l) => ({
              value: l.id,
              label: `${l.title} (${l.shortCode})`,
            }))}
            placeholder={scope.languages.length === 0 ? "Tillar yo'q" : undefined}
          />
        </div>
      )}
    </div>
  );
}

/**
 * Til hali tanlanmagan holatlar: yuklanish, xato, tillar yo'q.
 * Sahifa `scope.language` bo'lmaganda asosiy kontent o'rniga shuni ko'rsatadi.
 */
export function LanguageScopeFallback({ scope }: { scope: LanguageScope }) {
  if (scope.error && scope.languages.length === 0) {
    return (
      <Card>
        <ErrorState error={scope.error} onRetry={scope.refetch} />
      </Card>
    );
  }
  if (!scope.isLoading && scope.languages.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={Languages}
          title="Hozircha tillar yo'q"
          description="Taksonomiya har bir til uchun alohida yuritiladi. Avval kamida bitta til qo'shing."
          action={
            <Can perm="languages:create">
              <Link to="/admin/languages" className={buttonVariants({ variant: 'outline' })}>
                Tillar bo'limiga o'tish
              </Link>
            </Can>
          }
        />
      </Card>
    );
  }
  return <PageLoader className="min-h-[30vh]" />;
}
