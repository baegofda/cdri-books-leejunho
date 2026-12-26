import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HttpStatusCode } from 'axios';
import { describe, expect, it, vi } from 'vitest';

import { STORAGE_KEYS } from '@/core/constants/storageKeys';
import {
  createBook,
  createSearchResponse,
  getRequestedUrls,
  rejectWithStatus,
  resolveWith,
  stubKakaoAdapter,
} from '@/core/mocks/kakaoAdapter';
import { renderRoutes } from '@/core/mocks/renderRoutes';
import {
  getHistories,
  getHistoryList,
  getInput,
  getStoredHistories,
  queryHistoryList,
  search,
  setStoredHistories,
} from '@/core/mocks/searchHistory';
import type {
  ButtonClickParams,
  SearchParams,
} from '@/core/mocks/types/searchHistory';
import { waitForIdle } from '@/core/mocks/waitForIdle';

const HISTORIES = ['첫째', '둘째', '셋째'];

const ERROR_MESSAGE = '검색 결과를 불러오지 못했습니다.';

const respondWithBook = resolveWith(
  createSearchResponse({ documents: [createBook()], isEnd: true }),
);

const renderSearch = ({ histories = HISTORIES, path = '/search' } = {}) => {
  setStoredHistories({ histories });
  const adapter = stubKakaoAdapter(respondWithBook);
  const router = renderRoutes({ initialEntries: [path] });

  return { adapter, router, user: userEvent.setup() };
};

const renderOpenList = async (options?: Parameters<typeof renderSearch>[0]) => {
  const rendered = renderSearch(options);
  await rendered.user.click(getInput());

  return rendered;
};

const getQueryButton = ({ query }: SearchParams) =>
  screen.getByRole('button', { name: query });

const getDeleteButton = ({ query }: SearchParams) =>
  screen.getByRole('button', { name: `${query} 검색기록 삭제` });

const getSelectedCells = () =>
  screen.queryAllByRole('gridcell', { selected: true });

const expectSelected = ({ query }: SearchParams) => {
  const cells = getSelectedCells();
  expect(cells).toHaveLength(1);
  expect(cells[0]).toHaveTextContent(query);
  expect(getInput()).toHaveAttribute('aria-activedescendant', cells[0].id);
};

const expectNothingSelected = () => {
  expect(getSelectedCells()).toHaveLength(0);
  expect(getInput()).not.toHaveAttribute('aria-activedescendant');
};

const expectClosed = () => {
  expect(queryHistoryList()).not.toBeInTheDocument();
  expect(getInput()).toHaveAttribute('aria-expanded', 'false');
};

const getRequestedQueries = ({
  adapter,
}: Pick<ReturnType<typeof renderSearch>, 'adapter'>) =>
  getRequestedUrls(adapter).map((url) => url.searchParams.get('query'));

const clickWithoutButtonFocus = ({ button }: ButtonClickParams) => {
  const isFocusMoving = fireEvent.mouseDown(button);

  if (isFocusMoving) {
    act(() => getInput().blur());
  }

  expect(getHistoryList()).toBeVisible();
  fireEvent.mouseUp(button);
  fireEvent.click(button);
};

describe('검색기록 저장', () => {
  it('검색하면 목록이 닫힌 채로 남고, 검색창을 다시 누르면 방금 검색한 말이 맨 위에 보입니다', async () => {
    await renderOpenList();
    expect(getHistoryList()).toBeVisible();

    const user = await search({ query: '  넷째  ' });

    expectClosed();
    await screen.findByRole('listitem');
    await waitForIdle();
    expectClosed();

    await user.click(getInput());
    expect(getHistories()).toEqual(['넷째', ...HISTORIES]);
    expect(getInput()).toHaveAttribute('aria-expanded', 'true');
    expect(getInput()).toHaveAttribute('aria-controls', getHistoryList().id);
  });

  it('검색어 9개를 차례로 검색하면 가장 오래된 것을 지우고 8개를 남깁니다', async () => {
    const queries = Array.from({ length: 9 }, (_, index) => `${index + 1}번`);
    const { user } = renderSearch({ histories: [] });

    for (const query of queries) {
      await search({ query });
    }

    await user.click(getInput());
    expect(getHistories()).toEqual(queries.slice(1).reverse());
  });

  it('이미 있는 검색어로 검색하면 개수는 그대로이고 맨 위로 옮깁니다', async () => {
    const { user } = renderSearch();

    await search({ query: '셋째' });

    await user.click(getInput());
    expect(getHistories()).toEqual(['셋째', '첫째', '둘째']);
  });

  it('공백만으로 검색하면 기록과 목록이 그대로입니다', async () => {
    const { adapter } = await renderOpenList();

    await search({ query: '   ' });

    expect(getHistories()).toEqual(HISTORIES);
    expect(getStoredHistories()).toEqual(HISTORIES);
    expect(adapter).not.toHaveBeenCalled();
  });

  it('결과가 0건이거나 요청이 실패한 검색어도 남깁니다', async () => {
    const { adapter, user } = renderSearch({ histories: [] });
    adapter.mockImplementation(
      resolveWith(createSearchResponse({ totalCount: 0 })),
    );
    await search({ query: '없는 책' });
    adapter.mockImplementation(rejectWithStatus(HttpStatusCode.Unauthorized));
    await search({ query: '실패' });
    await screen.findByText(ERROR_MESSAGE);

    await user.click(getInput());

    expect(getHistories()).toEqual(['실패', '없는 책']);
  });

  it('지운 검색어로 "다시 시도"해도 다시 남기지 않습니다', async () => {
    const { adapter, user } = renderSearch({ histories: ['첫째'] });
    adapter.mockImplementation(rejectWithStatus(HttpStatusCode.Unauthorized));
    await search({ query: '실패' });
    await screen.findByText(ERROR_MESSAGE);
    await user.click(getInput());
    await user.click(getDeleteButton({ query: '실패' }));
    adapter.mockImplementation(respondWithBook);

    await user.click(screen.getByRole('button', { name: '다시 시도' }));
    await screen.findByRole('listitem');

    await user.click(getInput());
    expect(getHistories()).toEqual(['첫째']);
  });

  it('주소로 들어온 검색은 남기지 않습니다', async () => {
    await renderOpenList({ path: '/search?query=주소' });
    await screen.findByRole('listitem');

    expect(getHistories()).toEqual(HISTORIES);
    expect(getStoredHistories()).toEqual(HISTORIES);
  });

  it('상세 검색 조건이 있는 주소의 검색어도 남기지 않습니다', async () => {
    await renderOpenList({ path: '/search?query=상세&target=title' });
    await screen.findByRole('listitem');

    expect(getHistories()).toEqual(HISTORIES);
  });

  it('뒤로 가거나 앞으로 가도 개수와 순서가 그대로입니다', async () => {
    const { router, user } = renderSearch({ histories: [] });
    await search({ query: '첫째' });
    await search({ query: '둘째' });

    await act(() => router.navigate(-1));
    expect(getInput()).toHaveValue('첫째');
    expect(getStoredHistories()).toEqual(['둘째', '첫째']);
    await act(() => router.navigate(1));

    expect(getInput()).toHaveValue('둘째');
    await user.click(getInput());
    expect(getHistories()).toEqual(['둘째', '첫째']);
  });

  it('조합을 마친 글자로 Enter를 한 번 누르면 한 번만 요청하고 한 줄만 남깁니다', async () => {
    const { adapter, user } = renderSearch({ histories: [] });
    await user.click(getInput());
    fireEvent.compositionStart(getInput());
    fireEvent.change(getInput(), { target: { value: '무라카미 하루키' } });
    fireEvent.compositionEnd(getInput());
    await user.keyboard('{Enter}');
    await screen.findByRole('listitem');

    expect(getRequestedQueries({ adapter })).toEqual(['무라카미 하루키']);
    await user.click(getInput());
    expect(getHistories()).toEqual(['무라카미 하루키']);
  });

  it.each(['[첫째', '{}', '123', '["첫째",2]'])(
    '저장된 값이 %s이면 빈 목록으로 시작하고 새로 검색한 말부터 남깁니다',
    async (storedText) => {
      localStorage.setItem(STORAGE_KEYS.SEARCH_HISTORY, storedText);
      stubKakaoAdapter(respondWithBook);
      renderRoutes({ initialEntries: ['/search'] });
      const user = userEvent.setup();
      await user.click(getInput());
      expectClosed();

      await search({ query: '첫째' });

      await user.click(getInput());
      expect(getHistories()).toEqual(['첫째']);
    },
  );

  it('다른 탭에서 바뀐 기록을 열려 있는 목록에 반영하고 그 위에 새 검색어를 더합니다', async () => {
    const { user } = await renderOpenList();

    act(() => {
      setStoredHistories({ histories: ['다른 탭'] });
      window.dispatchEvent(
        new StorageEvent('storage', { key: STORAGE_KEYS.SEARCH_HISTORY }),
      );
    });
    expect(getHistories()).toEqual(['다른 탭']);

    await search({ query: '이 탭' });
    await user.click(getInput());
    expect(getHistories()).toEqual(['이 탭', '다른 탭']);
  });
});

describe('검색기록 목록', () => {
  it('기록이 없으면 검색창을 눌러도 열리지 않습니다', async () => {
    const { user } = await renderOpenList({ histories: [] });
    expect(getInput()).toHaveFocus();
    expectClosed();

    await user.keyboard('{ArrowDown}');
    expectClosed();
  });

  it('바깥을 누르거나 앞 요소로 가면 닫힙니다', async () => {
    const { user } = await renderOpenList();
    await user.click(screen.getByRole('heading', { level: 1 }));
    expectClosed();

    await user.click(getInput());
    expect(getHistoryList()).toBeVisible();
    await user.tab({ shift: true });
    expectClosed();
  });

  it('X를 누르면 검색하지 않고 그 줄만 지우며 다시 열어도 나타나지 않습니다', async () => {
    const { adapter, user } = await renderOpenList();

    await user.click(getDeleteButton({ query: '둘째' }));

    expect(getHistories()).toEqual(['첫째', '셋째']);
    expect(getInput()).toHaveFocus();
    expect(getStoredHistories()).toEqual(['첫째', '셋째']);

    await user.keyboard('{Escape}');
    expectClosed();
    await user.click(getInput());
    expect(getHistories()).toEqual(['첫째', '셋째']);
    expect(adapter).not.toHaveBeenCalled();
  });

  it('검색어를 누르면 그 말로 전체 검색을 하고 목록을 닫습니다', async () => {
    const { adapter, router, user } = await renderOpenList({
      path: '/search?query=상세&target=title',
    });
    await screen.findByRole('listitem');

    await user.click(getQueryButton({ query: '둘째' }));

    expectClosed();
    await waitFor(() => expect(getInput()).toHaveValue('둘째'));
    await waitFor(() =>
      expect(getRequestedQueries({ adapter })).toEqual(['상세', '둘째']),
    );
    const { location } = router.state;
    expect(new URLSearchParams(location.search).toString()).toBe(
      new URLSearchParams({ query: '둘째' }).toString(),
    );
    await waitForIdle();
    expectClosed();
    expect(getStoredHistories()).toEqual(['둘째', '첫째', '셋째']);
  });

  it('누른 버튼에 포커스를 주지 않는 브라우저에서도 X와 검색어를 누를 수 있습니다', async () => {
    const { adapter } = await renderOpenList();

    clickWithoutButtonFocus({ button: getDeleteButton({ query: '첫째' }) });
    expect(getHistories()).toEqual(['둘째', '셋째']);

    clickWithoutButtonFocus({ button: getQueryButton({ query: '셋째' }) });
    await screen.findByRole('listitem');
    expect(getRequestedQueries({ adapter })).toEqual(['셋째']);
  });

  it('마지막 남은 기록을 지우면 목록을 닫고 빈 목록을 저장합니다', async () => {
    const { user } = await renderOpenList({ histories: ['첫째'] });

    await user.click(getDeleteButton({ query: '첫째' }));

    expectClosed();
    expect(getInput()).toHaveFocus();
    expect(getStoredHistories()).toEqual([]);
  });

  it('검색어 버튼에 전체 검색어를 title로 둡니다', async () => {
    const query = '아주 긴 검색어 '.repeat(20).trim();
    await renderOpenList({ histories: [query] });

    expect(getQueryButton({ query })).toHaveAttribute('title', query);
  });
});

describe('검색기록 키보드 조작', () => {
  it('Tab으로 간 X에서 지우면 다음 줄, 앞 줄, 검색창 순서로 포커스를 옮깁니다', async () => {
    const { user } = await renderOpenList();
    await user.tab();
    expect(getQueryButton({ query: '첫째' })).toHaveFocus();
    await user.tab();
    expect(getDeleteButton({ query: '첫째' })).toHaveFocus();
    await user.tab();
    await user.tab();
    expect(getDeleteButton({ query: '둘째' })).toHaveFocus();

    await user.keyboard('{Enter}');
    expect(getHistories()).toEqual(['첫째', '셋째']);
    expect(getDeleteButton({ query: '셋째' })).toHaveFocus();

    await user.keyboard('{Enter}');
    expect(getHistories()).toEqual(['첫째']);
    expect(getDeleteButton({ query: '첫째' })).toHaveFocus();

    await user.keyboard('{Enter}');
    expectClosed();
    expect(getInput()).toHaveFocus();
  });

  it('Tab으로 간 검색어에서 Enter를 누르면 그 말로 검색합니다', async () => {
    const { adapter, user } = await renderOpenList();
    await user.tab();

    await user.keyboard('{Enter}');

    expectClosed();
    await screen.findByRole('listitem');
    expect(getRequestedQueries({ adapter })).toEqual(['첫째']);
  });

  it('아래 화살표를 두 번 누르고 Enter를 누르면 두 번째 기록으로 검색합니다', async () => {
    const { adapter, user } = await renderOpenList();

    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');

    expectClosed();
    await screen.findByRole('listitem');
    expect(getRequestedQueries({ adapter })).toEqual(['둘째']);
    await waitFor(() => expect(getInput()).toHaveValue('둘째'));
    expectClosed();
  });

  it('화살표는 검색어만 차례로 고르고 끝에서 이어지며 검색창의 글자와 포커스를 둡니다', async () => {
    const { adapter, user } = await renderOpenList();
    await user.keyboard('입력');
    expectNothingSelected();

    for (const query of ['첫째', '둘째', '셋째', '첫째']) {
      await user.keyboard('{ArrowDown}');
      expectSelected({ query });
    }

    for (const query of ['셋째', '둘째']) {
      await user.keyboard('{ArrowUp}');
      expectSelected({ query });
    }

    expect(getInput()).toHaveFocus();
    expect(getInput()).toHaveValue('입력');
    expect(adapter).not.toHaveBeenCalled();

    await user.keyboard('글');
    expectNothingSelected();
    await user.keyboard('{ArrowUp}');
    expectSelected({ query: '셋째' });
    await user.tab();
    expectNothingSelected();
    expect(getQueryButton({ query: '첫째' })).toHaveFocus();
  });

  it('고른 뒤 Escape를 누르면 닫고, 이어서 Enter를 누르면 검색창의 글자로 검색합니다', async () => {
    const { adapter, user } = await renderOpenList();
    await user.keyboard('입력{ArrowDown}{Escape}');

    expectClosed();
    expectNothingSelected();
    expect(getInput()).toHaveValue('입력');
    expect(getInput()).toHaveFocus();

    await user.keyboard('{Enter}');
    await screen.findByRole('listitem');
    expect(getRequestedQueries({ adapter })).toEqual(['입력']);
  });

  it('Escape로 닫은 뒤에는 글자를 입력해도 닫혀 있고 화살표나 클릭으로 다시 엽니다', async () => {
    const { user } = await renderOpenList();

    await user.keyboard('{Escape}abc123');
    expectClosed();
    await user.keyboard('{ArrowDown}');
    expect(getHistoryList()).toBeVisible();
    expectSelected({ query: '첫째' });

    await user.keyboard('{Escape}{ArrowUp}');
    expectSelected({ query: '셋째' });

    await user.keyboard('{Escape}');
    await user.click(getInput());
    expect(getHistoryList()).toBeVisible();
    expectNothingSelected();
  });

  it('목록 안에서 Escape를 누르면 닫고 검색창으로 돌아오며, 나갔다가 들어오면 다시 엽니다', async () => {
    const { user } = await renderOpenList();
    await user.tab();
    await user.tab();

    await user.keyboard('{Escape}');
    expectClosed();
    expect(getInput()).toHaveFocus();

    await user.tab({ shift: true });
    await user.tab();
    expect(getInput()).toHaveFocus();
    expect(getHistoryList()).toBeVisible();
  });

  it('한글을 조합하는 중의 화살표는 기록을 고르거나 목록을 열지 않습니다', async () => {
    const { user } = await renderOpenList();

    fireEvent.keyDown(getInput(), { key: 'ArrowDown', isComposing: true });
    expectNothingSelected();

    await user.keyboard('{Escape}');
    fireEvent.keyDown(getInput(), { key: 'ArrowUp', isComposing: true });
    expectClosed();
  });

  it.each(['Shift', 'Meta', 'Alt', 'Control'])(
    '%s와 함께 누른 화살표는 기록을 고르지 않고 브라우저에 맡깁니다',
    async (modifier) => {
      const { user } = await renderOpenList();
      const onKeyDown = vi.fn((event: KeyboardEvent) => event.defaultPrevented);
      window.addEventListener('keydown', onKeyDown);

      await user.keyboard(`{${modifier}>}{ArrowDown}{ArrowUp}{/${modifier}}`);

      window.removeEventListener('keydown', onKeyDown);
      expectNothingSelected();
      expect(onKeyDown).toHaveBeenCalledTimes(3);
      expect(onKeyDown).not.toHaveReturnedWith(true);
    },
  );
});

describe('다른 창에 다녀올 때', () => {
  const switchWindow = () => {
    const { activeElement } = document;
    fireEvent.focusOut(activeElement ?? document.body);
    fireEvent.focusIn(activeElement ?? document.body);
  };

  it('목록 안의 버튼에 있던 포커스와 열린 목록을 그대로 둡니다', async () => {
    const { user } = await renderOpenList();
    await user.tab();

    fireEvent.focusOut(getQueryButton({ query: '첫째' }));
    expect(getHistoryList()).toBeVisible();
    fireEvent.focusIn(getQueryButton({ query: '첫째' }));

    expect(getHistoryList()).toBeVisible();
    expect(getQueryButton({ query: '첫째' })).toHaveFocus();
  });

  it('고른 기록을 그대로 둡니다', async () => {
    const { user } = await renderOpenList();
    await user.keyboard('{ArrowDown}');

    switchWindow();

    expectSelected({ query: '첫째' });
  });

  it('Escape로 닫은 목록은 닫힌 채로 두고, 영역을 떠났다가 돌아오면 엽니다', async () => {
    const { user } = await renderOpenList();
    await user.keyboard('{Escape}');

    switchWindow();
    expectClosed();

    await user.click(screen.getByRole('heading', { level: 1 }));
    act(() => getInput().focus());
    expect(getHistoryList()).toBeVisible();
  });
});
