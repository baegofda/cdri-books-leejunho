import { act, fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { STORAGE_KEYS } from '@/core/constants/storageKeys';
import {
  createNumberedBooks,
  getFavoriteButton,
  getStoredFavorites,
  holdEnter,
  setFavoritesInOtherTab,
  setStoredFavorites,
} from '@/core/mocks/favorites';
import { setListEndVisible } from '@/core/mocks/intersectionObserver';
import {
  createSearchResponse,
  resolveWith,
  stubKakaoAdapter,
} from '@/core/mocks/kakaoAdapter';
import { renderRoutes } from '@/core/mocks/renderRoutes';
import { waitForIdle } from '@/core/mocks/waitForIdle';

const EMPTY_MESSAGE = '찜한 책이 없습니다.';

const getItems = () => screen.queryAllByRole('listitem');

const getTitles = () =>
  getItems().map((item) => within(item).getByText(/^책 \d+$/).textContent);

const getCountText = () =>
  screen.getByText(
    (_, element) =>
      element?.tagName === 'P' &&
      /^찜한 책 총 [\d,]+건$/.test(element.textContent),
  );

const getDetailButtons = () =>
  screen.getAllByRole('button', { name: '상세보기' });

const getExpandedStates = () =>
  getDetailButtons().map((button) => button.getAttribute('aria-expanded'));

const renderFavorites = (count: number) => {
  const adapter = stubKakaoAdapter(resolveWith(createSearchResponse()));
  const books = createNumberedBooks({ count });
  setStoredFavorites({ favorites: books });
  renderRoutes({ initialEntries: ['/favorites'] });

  return { adapter, books, user: userEvent.setup() };
};

const showEndOnce = () =>
  act(async () => {
    setListEndVisible({ isVisible: true });
    setListEndVisible({ isVisible: false });
  });

describe('내가 찜한 책', () => {
  it('저장한 책을 저장한 순서와 가격으로 보여 주고 요청하지 않습니다', async () => {
    const { adapter } = renderFavorites(3);

    expect(getCountText()).toHaveTextContent('찜한 책 총 3건');
    expect(getTitles()).toEqual(['책 1', '책 2', '책 3']);
    expect(screen.getAllByText('13,500원')).toHaveLength(3);
    expect(getFavoriteButton({ title: '책 1' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await waitForIdle();
    expect(adapter).not.toHaveBeenCalled();
  });

  it('처음에 10권을 보여 주고 목록 끝이 보일 때마다 10권씩 이어 보여 줍니다', async () => {
    const { adapter } = renderFavorites(21);
    await waitForIdle();
    expect(getItems()).toHaveLength(10);
    expect(getCountText()).toHaveTextContent('찜한 책 총 21건');

    await showEndOnce();
    await waitForIdle();
    expect(getItems()).toHaveLength(20);

    await showEndOnce();
    await waitForIdle();
    expect(getItems()).toHaveLength(21);
    expect(adapter).not.toHaveBeenCalled();
  });

  it('10권만 보일 때 해제하면 다음 책이 채워져 10권이 유지되고, 이어서 끝까지 볼 수 있습니다', async () => {
    const { user } = renderFavorites(24);

    await user.click(getFavoriteButton({ title: '책 10' }));

    expect(getTitles()).toHaveLength(10);
    expect(getTitles().at(-1)).toBe('책 11');
    expect(getFavoriteButton({ title: '책 11' })).toHaveFocus();
    await user.click(getFavoriteButton({ title: '책 1' }));
    expect(getTitles()).toHaveLength(10);
    expect(getTitles().at(-1)).toBe('책 12');
    expect(getCountText()).toHaveTextContent('찜한 책 총 22건');

    await showEndOnce();
    await waitForIdle();
    expect(getTitles()).toHaveLength(20);
    expect(getTitles().at(-1)).toBe('책 22');

    await showEndOnce();
    await waitForIdle();
    expect(getTitles()).toHaveLength(22);
    expect(getTitles().at(-1)).toBe('책 24');
  });

  it('펼친 줄에서 해제하면 바로 사라지고 건수가 줄며 해제한 책을 알립니다', async () => {
    const { user } = renderFavorites(3);
    const status = screen.getByRole('status');
    expect(status).toBeEmptyDOMElement();
    await user.click(getDetailButtons()[1]);

    await user.click(getFavoriteButton({ title: '책 2' }));

    expect(getTitles()).toEqual(['책 1', '책 3']);
    expect(getCountText()).toHaveTextContent('찜한 책 총 2건');
    expect(status).toHaveTextContent('찜을 해제했습니다. 책 2');
    expect(getStoredFavorites()).toHaveLength(2);
  });

  it('이어서 해제하면 같은 자리의 다음 책, 앞 책, 건수 문구 순서로 포커스를 옮깁니다', async () => {
    const { user } = renderFavorites(4);
    await user.click(getDetailButtons()[2]);
    act(() => getFavoriteButton({ title: '책 2' }).focus());

    await user.keyboard('{Enter}');
    const expandedButton = getFavoriteButton({ title: '책 3' });
    expect(expandedButton).toHaveFocus();
    expect(getExpandedStates()).toEqual(['false', 'true', 'false']);

    await user.keyboard('{Enter}');
    expect(getFavoriteButton({ title: '책 4' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(getFavoriteButton({ title: '책 1' })).toHaveFocus();
    await user.keyboard('{Enter}');

    expect(getCountText()).toHaveTextContent('찜한 책 총 0건');
    expect(getCountText()).toHaveFocus();
    expect(screen.getByText(EMPTY_MESSAGE)).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      '찜을 해제했습니다. 책 1',
    );
  });

  it('더블 클릭의 두 번째 클릭은 무시하고 서로 다른 책을 이어 누르면 모두 해제합니다', async () => {
    const { user } = renderFavorites(4);
    const button = getFavoriteButton({ title: '책 1' });

    fireEvent.click(button, { detail: 1 });
    fireEvent.click(getFavoriteButton({ title: '책 2' }), { detail: 2 });
    expect(getTitles()).toEqual(['책 2', '책 3', '책 4']);

    await user.click(getFavoriteButton({ title: '책 2' }));
    await user.click(getFavoriteButton({ title: '책 4' }));
    expect(getTitles()).toEqual(['책 3']);
  });

  it('Enter를 누르고 있으면 한 권만 해제하고, 뗐다가 다시 누르면 다음 책을 해제합니다', async () => {
    const { user } = renderFavorites(3);
    act(() => getFavoriteButton({ title: '책 1' }).focus());

    await user.keyboard('{Enter>}');
    holdEnter();
    holdEnter();
    expect(getTitles()).toEqual(['책 2', '책 3']);

    await user.keyboard('{/Enter}{Enter}');
    expect(getTitles()).toEqual(['책 3']);
  });

  it('같은 책을 다시 해제해도 안내를 새로 넣어 알립니다', async () => {
    const { books, user } = renderFavorites(2);
    const status = screen.getByRole('status');
    await user.click(getFavoriteButton({ title: '책 1' }));
    const { firstElementChild: firstNotice } = status;

    setFavoritesInOtherTab({ favorites: books });
    await user.click(getFavoriteButton({ title: '책 1' }));

    expect(status).toHaveTextContent('찜을 해제했습니다. 책 1');
    expect(status.firstElementChild).not.toBe(firstNotice);
  });

  it('화면에 쓰지 않는 필드가 비어 있어도 저장한 책을 보여 줍니다', () => {
    const [book] = createNumberedBooks({ count: 1 });
    setStoredFavorites({
      favorites: [
        { ...book, publisher: null, translators: null, status: undefined },
      ],
    });
    renderRoutes({ initialEntries: ['/favorites'] });

    expect(getTitles()).toEqual(['책 1']);
  });

  it('다른 탭에서 바뀌면 바로 반영하고 포커스를 옮기거나 알리지 않습니다', async () => {
    const { books, user } = renderFavorites(3);
    const [detailButton] = getDetailButtons();
    await user.click(detailButton);

    setFavoritesInOtherTab({ favorites: [books[0], books[2]] });
    expect(getTitles()).toEqual(['책 1', '책 3']);
    expect(getCountText()).toHaveTextContent('찜한 책 총 2건');
    expect(detailButton).toHaveFocus();
    expect(getExpandedStates()).toEqual(['true', 'false']);

    setFavoritesInOtherTab({ favorites: [books[2]] });
    expect(document.body).toHaveFocus();
    expect(screen.getByRole('status')).toBeEmptyDOMElement();

    setFavoritesInOtherTab({ favorites: books });
    expect(getTitles()).toEqual(['책 1', '책 2', '책 3']);
    expect(document.body).toHaveFocus();
  });

  it('메뉴로 다른 화면에 갔다가 돌아오면 모든 줄이 접혀 있습니다', async () => {
    const { user } = renderFavorites(2);
    await user.click(getDetailButtons()[0]);
    expect(getExpandedStates()).toEqual(['true', 'false']);

    await user.click(screen.getByRole('link', { name: '도서 검색' }));
    await user.click(screen.getByRole('link', { name: '내가 찜한 책' }));

    expect(getExpandedStates()).toEqual(['false', 'false']);
  });

  it.each([
    ['JSON으로 읽을 수 없는 값', '[{'],
    ['목록이 아닌 값', '{}'],
    [
      '항목 하나의 필드가 빠진 목록',
      JSON.stringify([...createNumberedBooks({ count: 1 }), { title: '책' }]),
    ],
    [
      '항목 하나의 저자가 목록이 아닌 목록',
      JSON.stringify([
        ...createNumberedBooks({ count: 1 }),
        { ...createNumberedBooks({ count: 1 })[0], authors: '저자' },
      ]),
    ],
    ['null이 섞인 목록', '[null]'],
  ])('저장된 값이 %s이면 빈 목록으로 시작합니다', (_, storedText) => {
    localStorage.setItem(STORAGE_KEYS.FAVORITES, storedText);
    renderRoutes({ initialEntries: ['/favorites'] });

    expect(getCountText()).toHaveTextContent('찜한 책 총 0건');
    expect(screen.getByText(EMPTY_MESSAGE)).toBeInTheDocument();
  });
});
