import { Outlet, ScrollRestoration } from 'react-router-dom';
import { AuthProvider } from '@/features/auth/AuthProvider';
import { useOfflineSync } from '@/features/offline/hooks';

/** Root route elementi: AuthProvider router ichida bo'lishi uchun (useNavigate). */
export function RootLayout() {
  useOfflineSync();
  return (
    <AuthProvider>
      <Outlet />
      <ScrollRestoration />
    </AuthProvider>
  );
}
