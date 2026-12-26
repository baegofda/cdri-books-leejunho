import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { createMemoryRouter, type MemoryRouterOpts } from 'react-router';
import { RouterProvider } from 'react-router/dom';

import { queryClient } from '@/core/lib/queryClient';
import { routes } from '@/routes';

export const renderRoutes = ({
  initialEntries,
}: Pick<MemoryRouterOpts, 'initialEntries'>) => {
  const router = createMemoryRouter(routes, { initialEntries });
  const { queries } = queryClient.getDefaultOptions();
  const client = new QueryClient({
    defaultOptions: { queries: { ...queries, retryDelay: 0 } },
  });
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );

  return router;
};
