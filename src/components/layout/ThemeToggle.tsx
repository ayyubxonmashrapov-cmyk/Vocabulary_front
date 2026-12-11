import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui';
import { useTheme } from '@/lib/theme';

export function ThemeToggle() {
  const { resolvedTheme, toggleTheme } = useTheme();
  const dark = resolvedTheme === 'dark';
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      aria-label={dark ? "Yorug' temaga o'tish" : "Qorong'i temaga o'tish"}
      title={dark ? "Yorug' tema" : "Qorong'i tema"}
    >
      {dark ? <Sun /> : <Moon />}
    </Button>
  );
}
