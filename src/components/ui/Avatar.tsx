import { useState } from 'react';
import { assetUrl } from '@/api/client';
import { cn } from '@/lib/cn';
import { initials } from '@/lib/format';

const sizes = {
  xs: 'size-6 text-[10px]',
  sm: 'size-8 text-xs',
  md: 'size-10 text-sm',
  lg: 'size-14 text-base',
  xl: 'size-24 text-2xl',
} as const;

export interface AvatarProps {
  /** `/uploads/...` yo'li yoki to'liq URL */
  src?: string | null;
  /** Bosh harflar va alt matni uchun, masalan `"Ali Valiyev"` */
  name?: string;
  size?: keyof typeof sizes;
  className?: string;
}

/** Rasm yoki (rasm bo'lmasa/yuklanmasa) bosh harflar. */
export function Avatar({ src, name = '', size = 'md', className }: AvatarProps) {
  const url = assetUrl(src);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const showImage = url && failedUrl !== url;

  return (
    <span
      className={cn(
        'relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full bg-primary-soft font-semibold text-primary',
        sizes[size],
        className,
      )}
    >
      {showImage ? (
        <img
          src={url}
          alt={name}
          className="size-full object-cover"
          onError={() => setFailedUrl(url)}
        />
      ) : (
        <span aria-label={name || undefined}>{initials(...name.split(/\s+/))}</span>
      )}
    </span>
  );
}
