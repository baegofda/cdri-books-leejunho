import { createBrowserRouter, Navigate, type RouteObject } from 'react-router';

import { ROUTE_PATHS } from '@/core/constants/routePaths';
import { AppLayout } from '@/core/templates/rootLayout';
import { FavoritesPage } from '@/pages/FavoritesPage';
import NotFoundPage from '@/pages/NotFoundPage';
import { SearchPage } from '@/pages/SearchPage';

export const routes: RouteObject[] = [
  {
    element: <AppLayout />,
    children: [
      {
        path: ROUTE_PATHS.ROOT,
        element: <Navigate to={ROUTE_PATHS.SEARCH} replace />,
      },
      { path: ROUTE_PATHS.SEARCH, element: <SearchPage /> },
      { path: ROUTE_PATHS.FAVORITES, element: <FavoritesPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];

export const router = createBrowserRouter(routes);
