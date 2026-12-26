import { type ByRoleOptions, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { renderRoutes } from '@/core/mocks/renderRoutes';

const getMenu = ({ name }: Pick<ByRoleOptions, 'name'>) =>
  screen.getByRole('link', { name });

describe('Header', () => {
  it('로고와 두 메뉴를 보여 준다', () => {
    renderRoutes({ initialEntries: ['/search'] });

    expect(
      screen.getByRole('img', { name: 'CERTICOS BOOKS' }),
    ).toBeInTheDocument();
    expect(getMenu({ name: '도서 검색' })).toBeInTheDocument();
    expect(getMenu({ name: '내가 찜한 책' })).toBeInTheDocument();
  });

  it.each(['/search/abc', '/favorites/1'])(
    '하위 경로 %s에서는 현재 메뉴가 없다',
    (path) => {
      renderRoutes({ initialEntries: [path] });

      expect(getMenu({ name: '도서 검색' })).not.toHaveAttribute(
        'aria-current',
      );
      expect(getMenu({ name: '내가 찜한 책' })).not.toHaveAttribute(
        'aria-current',
      );
    },
  );

  it('끝에 /가 붙은 주소에서도 현재 메뉴를 표시한다', () => {
    renderRoutes({ initialEntries: ['/search/'] });

    expect(
      screen.getByRole('heading', { level: 1, name: '도서 검색' }),
    ).toBeInTheDocument();
    expect(getMenu({ name: '도서 검색' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(getMenu({ name: '내가 찜한 책' })).not.toHaveAttribute(
      'aria-current',
    );
  });

  it('메뉴를 누르면 화면이 바뀌고 현재 메뉴만 표시한다', async () => {
    const user = userEvent.setup();
    renderRoutes({ initialEntries: ['/search'] });

    expect(getMenu({ name: '도서 검색' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(getMenu({ name: '내가 찜한 책' })).not.toHaveAttribute(
      'aria-current',
    );

    await user.click(getMenu({ name: '내가 찜한 책' }));

    expect(
      screen.getByRole('heading', { level: 1, name: '내가 찜한 책' }),
    ).toBeInTheDocument();
    expect(getMenu({ name: '내가 찜한 책' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(getMenu({ name: '도서 검색' })).not.toHaveAttribute('aria-current');

    await user.click(getMenu({ name: '도서 검색' }));

    expect(
      screen.getByRole('heading', { level: 1, name: '도서 검색' }),
    ).toBeInTheDocument();
    expect(getMenu({ name: '도서 검색' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });
});
