import { createBrowserRouter, type RouteObject } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { ErrorPage } from '@/components/layout/ErrorPage';
import { NotFoundPage } from '@/components/layout/NotFoundPage';
import { RootLayout } from '@/components/layout/RootLayout';
import { PageLoader } from '@/components/ui';
import { accountRoutes } from '@/features/account/routes';
import { adminUsersRoutes } from '@/features/admin-users/routes';
import { RequireGuest } from '@/features/auth/guards';
import { authRoutes } from '@/features/auth/routes';
import { dictionaryRoutes } from '@/features/dictionary/routes';
import { discoveryRoutes } from '@/features/discovery/routes';
import { studyRoutes } from '@/features/study/routes';
import { taxonomyRoutes } from '@/features/taxonomy/routes';
import { wordListsRoutes } from '@/features/word-lists/routes';
import { wordRelationsRoutes } from '@/features/word-relations/routes';
import { withAuth } from './route-helpers';

/**
 * Marshrutlar daraxti. Feature agentlar bu faylni EMAS, o'z `features/<x>/routes.tsx`
 * faylini tahrirlaydi.
 */
export const routes: RouteObject[] = [
  {
    element: <RootLayout />,
    errorElement: <ErrorPage />,
    HydrateFallback: () => <PageLoader className="min-h-screen" />,
    children: [
      {
        element: (
          <RequireGuest>
            <AuthLayout />
          </RequireGuest>
        ),
        children: authRoutes,
      },
      {
        path: '/',
        element: <AppLayout />,
        children: [
          {
            // Layout saqlanib qolishi uchun xatolar shu yerda ushlanadi
            errorElement: <ErrorPage />,
            children: [
              // Hammaga ochiq (history bundan mustasno, u o'z routes.tsx'ida o'ralgan)
              ...dictionaryRoutes,
              ...discoveryRoutes,
              withAuth([
                ...accountRoutes,
                ...adminUsersRoutes,
                ...taxonomyRoutes,
                // Learner features (Phase 0)
                ...wordListsRoutes,
                ...studyRoutes,
              ]),
              ...wordRelationsRoutes,
              { path: '*', element: <NotFoundPage /> },
            ],
          },
        ],
      },
    ],
  },
];

export const router = createBrowserRouter(routes, {
  future: {
    v7_relativeSplatPath: true,
    v7_fetcherPersist: true,
    v7_normalizeFormMethod: true,
    v7_partialHydration: true,
    v7_skipActionErrorRevalidation: true,
  },
});
