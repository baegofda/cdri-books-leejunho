import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  createNumberedBooks,
  getFavoriteButton,
  getStoredFavorites,
  holdEnter,
  setFavoritesInOtherTab,
  setStoredFavorites,
} from '@/core/mocks/favorites';
import {
  createBook,
  createSearchResponse,
  resolveWith,
  stubKakaoAdapter,
} from '@/core/mocks/kakaoAdapter';
import { renderRoutes } from '@/core/mocks/renderRoutes';
import type { Book } from '@/domains/books/api/types';

const renderBooks = async (documents: Book[]) => {
  stubKakaoAdapter(resolveWith(createSearchResponse({ documents })));
  const router = renderRoutes({ initialEntries: ['/search?query=a'] });
  await screen.findAllByRole('listitem');

  return { router, user: userEvent.setup() };
};

const getHeartSource = (title: string) => {
  const heart = getFavoriteButton({ title }).querySelector('img');

  return heart?.getAttribute('src');
};

describe('검색 결과의 찜하기', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('접힌 줄에서 누르면 채워지고 다시 누르면 비며 줄은 펼쳐지지 않습니다', async () => {
    const { user } = await renderBooks([createBook({ title: '책' })]);
    const button = getFavoriteButton({ title: '책' });
    const detailButton = screen.getByRole('button', { name: '상세보기' });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    expect(getHeartSource('책')).toBe('/images/favorite_mark_line_small.svg');

    await user.click(button);
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(getHeartSource('책')).toBe('/images/favorite_mark_fill_small.svg');
    expect(detailButton).toHaveAttribute('aria-expanded', 'false');

    await user.click(button);
    expect(button).toHaveAttribute('aria-pressed', 'false');
    expect(detailButton).toHaveAttribute('aria-expanded', 'false');
    expect(getStoredFavorites()).toEqual([]);
  });

  it('접힌 줄에서 찜하면 큰 표지도 채워지고, 큰 표지에서 해제하면 접힌 줄도 빕니다', async () => {
    const { user } = await renderBooks([createBook({ title: '책' })]);
    const detailButton = screen.getByRole('button', { name: '상세보기' });
    await user.click(getFavoriteButton({ title: '책' }));

    await user.click(detailButton);
    expect(getHeartSource('책')).toBe('/images/favorite_mark_fill.svg');

    await user.click(getFavoriteButton({ title: '책' }));
    expect(getHeartSource('책')).toBe('/images/favorite_mark_line.svg');

    await user.click(detailButton);
    expect(getHeartSource('책')).toBe('/images/favorite_mark_line_small.svg');
  });

  it('키보드로 누를 수 있고 펼친 줄에서 찜하기, 상세보기, 구매하기 순서로 갑니다', async () => {
    const { user } = await renderBooks([createBook({ title: '책' })]);
    const detailButton = screen.getByRole('button', { name: '상세보기' });
    await user.click(detailButton);
    const button = getFavoriteButton({ title: '책' });
    act(() => button.focus());

    await user.keyboard('{Enter}');
    expect(button).toHaveAttribute('aria-pressed', 'true');
    await user.keyboard(' ');
    expect(button).toHaveAttribute('aria-pressed', 'false');
    expect(button).toHaveFocus();

    await user.tab();
    expect(detailButton).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('link', { name: '구매하기' })).toHaveFocus();
  });

  it('Enter를 누르고 있어도 찜과 해제를 반복하지 않습니다', async () => {
    const { user } = await renderBooks([createBook({ title: '책' })]);
    const button = getFavoriteButton({ title: '책' });
    act(() => button.focus());

    await user.keyboard('{Enter>}');
    holdEnter();
    expect(button).toHaveAttribute('aria-pressed', 'true');

    await user.keyboard('{/Enter}{Enter}');
    expect(button).toHaveAttribute('aria-pressed', 'false');
  });

  it('isbn이 같고 출간일이 다른 책은 따로 찜합니다', async () => {
    const isbn = '977123456700';
    const { user } = await renderBooks([
      createBook({ title: '1월호', isbn, datetime: '2021-01-01' }),
      createBook({ title: '2월호', isbn, datetime: '2021-02-01' }),
    ]);

    await user.click(getFavoriteButton({ title: '1월호' }));

    expect(getFavoriteButton({ title: '1월호' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(getFavoriteButton({ title: '2월호' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  it('누른 시점의 책 정보를 통째로 최근에 찜한 순서로 저장하고, 찜한 책 화면에 보여 줍니다', async () => {
    const books = createNumberedBooks({ count: 2 });
    const { user } = await renderBooks(books);
    await user.click(getFavoriteButton({ title: '책 1' }));
    await user.click(getFavoriteButton({ title: '책 2' }));
    expect(getStoredFavorites()).toEqual([books[1], books[0]]);

    await user.click(screen.getByRole('link', { name: '내가 찜한 책' }));

    expect(screen.getByRole('main')).toHaveTextContent('찜한 책 총 2건');
    const items = screen.getAllByRole('listitem');
    expect(within(items[0]).getByText('책 2')).toBeInTheDocument();
    expect(within(items[1]).getByText('책 1')).toBeInTheDocument();
  });

  it('찜한 뒤 가격이 달라져도 저장한 정보는 그대로이고, 다시 찜하면 새 정보로 저장합니다', async () => {
    const savedBook = createBook({ title: '책', sale_price: 10000 });
    setStoredFavorites({ favorites: [savedBook] });
    const nextBook = { ...savedBook, sale_price: 9000 };
    const { user } = await renderBooks([nextBook]);
    const button = getFavoriteButton({ title: '책' });
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(getStoredFavorites()).toEqual([savedBook]);

    await user.click(button);
    await user.click(button);

    expect(getStoredFavorites()).toEqual([nextBook]);
  });

  it('다시 그리기 전에 이어서 눌러도 누른 횟수대로 찜하고 해제합니다', async () => {
    const books = createNumberedBooks({ count: 2 });
    await renderBooks(books);
    const button = getFavoriteButton({ title: '책 1' });

    act(() => {
      button.click();
      button.click();
    });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    expect(getStoredFavorites()).toEqual([]);

    act(() => {
      button.click();
      getFavoriteButton({ title: '책 2' }).click();
      button.click();
      button.click();
    });
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(getStoredFavorites()).toEqual(books);
  });

  it('다른 탭에서 찜하거나 해제하면 하트에 바로 반영하고 이어서 누른 내용과 합칩니다', async () => {
    const books = createNumberedBooks({ count: 2 });
    const { user } = await renderBooks(books);

    setFavoritesInOtherTab({ favorites: [books[0]] });
    const button = getFavoriteButton({ title: '책 1' });
    expect(button).toHaveAttribute('aria-pressed', 'true');

    await user.click(getFavoriteButton({ title: '책 2' }));
    expect(getStoredFavorites()).toEqual([books[1], books[0]]);

    setFavoritesInOtherTab({ favorites: [books[1]] });
    expect(button).toHaveAttribute('aria-pressed', 'false');
  });

  it('저장하지 못해도 하트와 찜한 책 화면에는 바뀐 내용을 보여 주고 저장된 값은 그대로 둡니다', async () => {
    const books = createNumberedBooks({ count: 2 });
    setStoredFavorites({ favorites: [books[0]] });
    const { user } = await renderBooks(books);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });

    await user.click(getFavoriteButton({ title: '책 1' }));
    await user.click(getFavoriteButton({ title: '책 2' }));
    expect(getFavoriteButton({ title: '책 1' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    expect(getFavoriteButton({ title: '책 2' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(getStoredFavorites()).toEqual([books[0]]);

    await user.click(screen.getByRole('link', { name: '내가 찜한 책' }));
    const item = within(screen.getByRole('listitem'));
    expect(item.getByText('책 2')).toBeInTheDocument();
    await user.click(getFavoriteButton({ title: '책 2' }));
    expect(screen.getByRole('main')).toHaveTextContent('찜한 책 총 0건');
  });
});
