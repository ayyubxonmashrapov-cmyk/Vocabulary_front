import { Outlet, ScrollRestoration } from 'react-router-dom';
import { AuthProvider } from '@/features/auth/AuthProvider';

/** Root route elementi: AuthProvider router ichida bo'lishi uchun (useNavigate). */
export function RootLayout() {
  return (
    <AuthProvider>
      <Outlet />
      <ScrollRestoration />
    </AuthProvider>
  );
}
