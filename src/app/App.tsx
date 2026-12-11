import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { RouterProvider } from 'react-router-dom';
import { ConfirmProvider, Toaster } from '@/components/ui';
import { ThemeProvider } from '@/lib/theme';
import { queryClient } from './queryClient';
import { router } from './router';

/** Provayderlar tartibi: Theme → Query → Confirm → Router (AuthProvider router ichida, RootLayout'da). */
export function App() {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <ConfirmProvider>
          <RouterProvider router={router} future={{ v7_startTransition: true }} />
        </ConfirmProvider>
        <Toaster />
        {import.meta.env.DEV && <ReactQueryDevtools buttonPosition="bottom-left" />}
      </QueryClientProvider>
    </ThemeProvider>
  );
}
