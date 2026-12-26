import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { renderRoutes } from '@/core/mocks/renderRoutes';

describe('pages', () => {
  it.each([
    ['/search', '도서 검색 결과 총 0건', '검색된 결과가 없습니다.'],
    ['/favorites', '찜한 책 총 0건', '찜한 책이 없습니다.'],
  ])('%s는 건수와 빈 상태를 보여 준다', (path, countText, emptyText) => {
    renderRoutes({ initialEntries: [path] });

    expect(screen.getByText(emptyText)).toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveTextContent(countText);
  });

  it('없는 주소의 안내 화면에서 링크를 키보드로 눌러 도서 검색으로 간다', async () => {
    const user = userEvent.setup();
    const router = renderRoutes({ initialEntries: ['/abc'] });

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: '페이지를 찾을 수 없습니다.',
      }),
    ).toBeInTheDocument();

    screen.getByRole('link', { name: '도서 검색으로 가기' }).focus();
    await user.keyboard('{Enter}');

    const { location } = router.state;
    expect(location.pathname).toBe('/search');
    expect(
      screen.getByRole('heading', { level: 1, name: '도서 검색' }),
    ).toBeInTheDocument();
  });
});
