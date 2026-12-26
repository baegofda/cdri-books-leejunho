import { render } from '@testing-library/react';
import { createMemoryRouter, type MemoryRouterOpts } from 'react-router';
import { RouterProvider } from 'react-router/dom';

import { routes } from '@/routes';

export const renderRoutes = ({
  initialEntries,
}: Pick<MemoryRouterOpts, 'initialEntries'>) => {
  const router = createMemoryRouter(routes, { initialEntries });
  render(<RouterProvider router={router} />);

  return router;
};
