import { act, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderRoutes } from '@/core/mocks/renderRoutes';

const getPathname = ({ state }: ReturnType<typeof renderRoutes>) =>
  state.location.pathname;

describe('routes', () => {
  it('/로 들어오면 /search로 옮기고 뒤로 가기는 /를 건너뛴다', async () => {
    const router = renderRoutes({ initialEntries: ['/favorites', '/'] });

    expect(
      await screen.findByRole('heading', { level: 1, name: '도서 검색' }),
    ).toBeInTheDocument();
    expect(getPathname(router)).toBe('/search');

    await act(() => router.navigate(-1));

    expect(getPathname(router)).toBe('/favorites');
  });

  it('없는 주소는 옮기지 않고 헤더를 보여 주며 현재 메뉴가 없다', () => {
    const router = renderRoutes({ initialEntries: ['/abc'] });

    expect(getPathname(router)).toBe('/abc');
    expect(
      screen.getByRole('img', { name: 'CERTICOS BOOKS' }),
    ).toBeInTheDocument();

    const menus = within(screen.getByRole('navigation')).getAllByRole('link');

    expect(menus).toHaveLength(2);
    menus.forEach((menu) => {
      expect(menu).not.toHaveAttribute('aria-current');
    });
  });
});
