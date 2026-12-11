import { Menu as MenuIcon } from 'lucide-react';
import { Button } from '@/components/ui';
import { StreakBadge } from '@/features/study/StreakBadge';
import { GlobalSearch } from './GlobalSearch';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';
import { UserMenu } from './UserMenu';

export function Header({ onOpenSidebar }: { onOpenSidebar: () => void }) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-border bg-background/85 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/70 sm:gap-4 sm:px-6">
      <Button
        variant="ghost"
        size="icon"
        className="-ml-2 lg:hidden"
        onClick={onOpenSidebar}
        aria-label="Menyuni ochish"
      >
        <MenuIcon />
      </Button>
      <Logo className="mr-2 hidden sm:flex lg:hidden" />
      <GlobalSearch className="min-w-0 flex-1" />
      <div className="ml-auto flex items-center gap-1 sm:gap-2">
        {/* Slot: Agent S (study) */}
        <StreakBadge />
        <ThemeToggle />
        <UserMenu />
      </div>
    </header>
  );
}
