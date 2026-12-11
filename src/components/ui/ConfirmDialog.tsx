import { AlertTriangle } from 'lucide-react';
import { useCallback, useRef, useState, type ReactNode } from 'react';
import { Button } from './Button';
import { ConfirmContext, type ConfirmOptions } from './confirm-context';
import { Modal } from './Modal';

export interface ConfirmDialogProps extends ConfirmOptions {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
}

/** Boshqariladigan tasdiqlash dialogi. Ko'pincha `useConfirm()` qulayroq. */
export function ConfirmDialog({
  open,
  onConfirm,
  onCancel,
  loading,
  title = 'Ishonchingiz komilmi?',
  description,
  confirmText = 'Tasdiqlash',
  cancelText = 'Bekor qilish',
  variant = 'primary',
}: ConfirmDialogProps) {
  return (
    <Modal
      open={open}
      onClose={onCancel}
      size="sm"
      footer={
        <>
          <Button variant="outline" onClick={onCancel} disabled={loading}>
            {cancelText}
          </Button>
          <Button variant={variant} onClick={onConfirm} loading={loading} data-autofocus>
            {confirmText}
          </Button>
        </>
      }
    >
      <div className="flex gap-4 pt-3">
        {variant === 'destructive' && (
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-destructive-soft text-destructive">
            <AlertTriangle className="size-5" />
          </span>
        )}
        <div className="min-w-0">
          <h2 className="text-base font-semibold">{title}</h2>
          {description && <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>}
        </div>
      </div>
    </Modal>
  );
}

/** Ilova ildizida bir marta o'raladi (src/app/App.tsx). `useConfirm()` ni ta'minlaydi. */
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ConfirmOptions | null>(null);
  const resolver = useRef<((v: boolean) => void) | null>(null);

  const confirm = useCallback((options: ConfirmOptions = {}) => {
    resolver.current?.(false);
    setState(options);
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const close = (value: boolean) => {
    resolver.current?.(value);
    resolver.current = null;
    setState(null);
  };

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <ConfirmDialog
        open={state !== null}
        {...state}
        onConfirm={() => close(true)}
        onCancel={() => close(false)}
      />
    </ConfirmContext.Provider>
  );
}
