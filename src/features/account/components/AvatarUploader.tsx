import { ImageUp, Trash2, Upload, X } from 'lucide-react';
import { useEffect, useId, useRef, useState, type DragEvent } from 'react';
import { getErrorMessage, getErrorStatus } from '@/api/client';
import type { User } from '@/api/types';
import {
  Avatar,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  useConfirm,
} from '@/components/ui';
import { cn } from '@/lib/cn';
import { fullName } from '@/lib/format';
import { useRemoveAvatar, useUploadAvatar } from '../hooks';
import { AVATAR_ACCEPT, formatBytes, validateAvatarFile } from '../utils';

interface Pending {
  file: File;
  url: string;
}

/** Profil rasmini yuklash: drag & drop yoki tanlash → oldindan ko'rish → yuklash (progress bilan). */
export function AvatarUploader({ user }: { user: User }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const hintId = useId();
  const [pending, setPending] = useState<Pending | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
  const upload = useUploadAvatar();
  const remove = useRemoveAvatar();
  const confirm = useConfirm();

  // Unmount bo'lganda oldindan ko'rish URL'ini bo'shatish
  const pendingRef = useRef<Pending | null>(null);
  useEffect(() => {
    pendingRef.current = pending;
  }, [pending]);
  useEffect(
    () => () => {
      if (pendingRef.current) URL.revokeObjectURL(pendingRef.current.url);
    },
    [],
  );

  const replacePending = (next: Pending | null) => {
    if (pending) URL.revokeObjectURL(pending.url);
    setPending(next);
  };

  const pickFile = (file: File | undefined) => {
    if (!file || upload.isPending) return;
    const message = validateAvatarFile(file);
    if (message) {
      setError(message);
      replacePending(null);
      return;
    }
    setError(null);
    replacePending({ file, url: URL.createObjectURL(file) });
  };

  const onDrop = (e: DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setDragging(false);
    pickFile(e.dataTransfer.files?.[0]);
  };

  const onUpload = () => {
    if (!pending) return;
    setError(null);
    setProgress(0);
    upload.mutate(
      { file: pending.file, onProgress: setProgress },
      {
        onSuccess: () => replacePending(null),
        onError: (err) => {
          const status = getErrorStatus(err);
          setError(
            status === 413
              ? 'Fayl hajmi juda katta. Ruxsat etilgan maksimal hajm 2 MB'
              : getErrorMessage(err),
          );
        },
      },
    );
  };

  const onRemove = async () => {
    const ok = await confirm({
      title: "Profil rasmi o'chirilsinmi?",
      description: "Rasm o'rniga ism-familiyangiz bosh harflari ko'rsatiladi.",
      confirmText: "O'chirish",
      variant: 'destructive',
    });
    if (ok) remove.mutate();
  };

  const busy = upload.isPending || remove.isPending;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profil rasmi</CardTitle>
        <CardDescription>JPEG, PNG yoki WEBP, 2 MB gacha</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-stretch">
          <div className="relative">
            <Avatar
              src={pending?.url ?? user.profileImage}
              name={fullName(user)}
              size="xl"
              className={cn('ring-4 ring-surface-2', pending && 'ring-primary/30')}
            />
            {pending && (
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-md bg-primary px-1.5 py-0.5 text-[10px] font-medium text-primary-foreground">
                Ko'rinish
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              if (!dragging) setDragging(true);
            }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
            }}
            onDrop={onDrop}
            disabled={busy}
            aria-describedby={hintId}
            className={cn(
              'flex min-h-24 w-full flex-1 flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed px-4 py-4 text-center text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60',
              dragging
                ? 'border-primary bg-primary-soft text-primary'
                : 'border-input text-muted-foreground hover:border-primary/50 hover:bg-surface-2',
            )}
          >
            <ImageUp className="size-6" aria-hidden />
            <span className="font-medium text-foreground">
              {dragging
                ? 'Rasmni shu yerga tashlang'
                : 'Rasm tanlash yoki shu yerga sudrab tashlash'}
            </span>
            <span id={hintId} className="text-xs">
              {pending
                ? `${pending.file.name} · ${formatBytes(pending.file.size)}`
                : 'Kvadrat rasm eng yaxshi ko‘rinadi'}
            </span>
          </button>
          <input
            ref={inputRef}
            type="file"
            accept={AVATAR_ACCEPT}
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            onChange={(e) => {
              pickFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </div>

        {upload.isPending && (
          <div className="flex flex-col gap-1.5">
            <div
              role="progressbar"
              aria-label="Yuklanish jarayoni"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
              className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
            >
              <div
                className="h-full rounded-full bg-primary transition-[width]"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground">Yuklanmoqda… {progress}%</p>
          </div>
        )}

        {error && (
          <p role="alert" className="text-sm font-medium text-destructive">
            {error}
          </p>
        )}

        <div className="flex flex-wrap justify-end gap-2">
          {pending ? (
            <>
              <Button
                variant="ghost"
                onClick={() => {
                  replacePending(null);
                  setError(null);
                }}
                disabled={upload.isPending}
              >
                <X />
                Bekor qilish
              </Button>
              <Button onClick={onUpload} loading={upload.isPending}>
                {!upload.isPending && <Upload />}
                Yuklash
              </Button>
            </>
          ) : (
            user.profileImage && (
              <Button
                variant="outline"
                onClick={() => void onRemove()}
                loading={remove.isPending}
                disabled={busy}
                className="text-destructive"
              >
                {!remove.isPending && <Trash2 />}
                Rasmni o'chirish
              </Button>
            )
          )}
        </div>
      </CardContent>
    </Card>
  );
}
