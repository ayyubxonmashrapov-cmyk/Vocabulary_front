import { Toaster as Sonner } from 'sonner';
import { useTheme } from '@/lib/theme';

/** Sonner toaster (ilova ildizida bir marta). Toast chiqarish: `import { toast } from 'sonner'`. */
export function Toaster() {
  const { resolvedTheme } = useTheme();
  return (
    <Sonner
      theme={resolvedTheme}
      position="top-right"
      richColors
      closeButton
      toastOptions={{ className: 'font-sans', style: { borderRadius: '0.75rem' } }}
    />
  );
}
