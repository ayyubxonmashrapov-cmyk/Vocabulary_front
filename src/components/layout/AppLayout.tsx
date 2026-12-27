import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Drawer } from '@/components/ui';
import { PendingSave } from '@/features/word-lists/PendingSave';
import { Header } from './Header';
import { Logo } from './Logo';
import { Sidebar, SidebarNav } from './Sidebar';

/** Asosiy layout (mehmon va tizimga kirganlar uchun): sidebar + header + kontent. */
export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  return (
    <div className="min-h-screen bg-background">
      <PendingSave />
      <Sidebar />
      <Drawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        side="left"
        title={<Logo />}
        className="w-72"
      >
        <SidebarNav onNavigate={() => setMobileOpen(false)} />
      </Drawer>
      <div className="flex min-h-screen flex-col lg:pl-64">
        <Header onOpenSidebar={() => setMobileOpen(true)} />
        <main
          id="main"
          className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8"
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
