import { AlertTriangle } from 'lucide-react';
import { isRouteErrorResponse, Link, useRouteError } from 'react-router-dom';
import { getErrorMessage } from '@/api/client';
import { Button, buttonVariants } from '@/components/ui';
import { NotFoundPage } from './NotFoundPage';

/** Router `errorElement` — render/loader xatolari uchun. */
export function ErrorPage() {
  const error = useRouteError();
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFoundPage />;

  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : getErrorMessage(error);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-destructive-soft text-destructive">
        <AlertTriangle className="size-7" />
      </span>
      <h1 className="mt-5 text-2xl font-semibold tracking-tight">Nimadir noto'g'ri ketdi</h1>
      <p className="mt-2 max-w-md text-muted-foreground">{message}</p>
      {import.meta.env.DEV && error instanceof Error && error.stack && (
        <pre className="mt-6 max-h-56 w-full max-w-2xl overflow-auto rounded-xl border border-border bg-surface-2 p-4 text-left text-xs text-muted-foreground">
          {error.stack}
        </pre>
      )}
      <div className="mt-8 flex gap-2">
        <Button variant="outline" onClick={() => window.location.reload()}>
          Sahifani yangilash
        </Button>
        <Link to="/" className={buttonVariants()}>
          Bosh sahifa
        </Link>
      </div>
    </div>
  );
}
