import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { IconButtonProps } from '@/core/components/IconButton';
import {
  createNumberedBooks,
  getFavoriteButton,
  setStoredFavorites,
} from '@/core/mocks/favorites';
import { setListEndVisible } from '@/core/mocks/intersectionObserver';
import {
  createSearchResponse,
  resolveWith,
  stubKakaoAdapter,
} from '@/core/mocks/kakaoAdapter';
import { renderRoutes } from '@/core/mocks/renderRoutes';
import type { BookListItemTitleProps } from '@/domains/books/libraries/shared/components/BookListItem';

const { onRowRender, onButtonRender } = vi.hoisted(() => ({
  onRowRender: vi.fn(),
  onButtonRender: vi.fn(),
}));

vi.mock(
  '@/domains/books/libraries/shared/components/BookListItem/BookListItemTitle',
  () => ({
    default: ({ title }: BookListItemTitleProps) => {
      onRowRender(title);

      return <strong>{title}</strong>;
    },
  }),
);

vi.mock('@/core/components/IconButton/IconButton', () => ({
  default: ({
    onClick,
    'aria-label': label,
    'aria-pressed': isPressed,
  }: IconButtonProps) => {
    onButtonRender(label);

    return (
      <button
        aria-label={label}
        aria-pressed={isPressed}
        type='button'
        onClick={onClick}
      />
    );
  },
}));

const BOOK_COUNT = 30;

const expectRowCount = () =>
  expect(screen.getAllByRole('listitem')).toHaveLength(BOOK_COUNT);

const clearRenderCounts = () => {
  onRowRender.mockClear();
  onButtonRender.mockClear();
};

describe('찜하기의 렌더링 횟수', () => {
  beforeEach(clearRenderCounts);

  it('검색 결과 30권에서 한 권을 찜하면 그 책의 찜하기 버튼만 한 번 다시 그립니다', async () => {
    const documents = createNumberedBooks({ count: BOOK_COUNT });
    stubKakaoAdapter(
      resolveWith(createSearchResponse({ documents, isEnd: true })),
    );
    renderRoutes({ initialEntries: ['/search?query=a'] });
    await screen.findAllByRole('listitem');
    expectRowCount();
    const user = userEvent.setup();
    const [detailButton] = screen.getAllByRole('button', { name: '상세보기' });
    await user.click(detailButton);
    clearRenderCounts();

    await user.click(getFavoriteButton({ title: '책 1' }));

    expect(getFavoriteButton({ title: '책 1' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(onButtonRender.mock.calls).toEqual([['책 1 찜하기']]);
    expect(onRowRender).not.toHaveBeenCalled();
  });

  it('찜한 책 30권에서 한 권을 해제해도 남은 줄을 다시 그리지 않습니다', async () => {
    setStoredFavorites({
      favorites: createNumberedBooks({ count: BOOK_COUNT }),
    });
    renderRoutes({ initialEntries: ['/favorites'] });
    await act(async () => {
      setListEndVisible({ isVisible: true });
    });
    await vi.waitFor(expectRowCount);
    clearRenderCounts();

    await userEvent.click(getFavoriteButton({ title: '책 2' }));

    expect(screen.getAllByRole('listitem')).toHaveLength(BOOK_COUNT - 1);
    expect(onButtonRender).not.toHaveBeenCalled();
    expect(onRowRender).not.toHaveBeenCalled();
  });
});
