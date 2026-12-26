import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HttpStatusCode } from 'axios';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  getDetailCloseButton,
  getDetailInput,
  getDetailPopup,
  getDetailSubmitButton,
  getDetailTrigger,
  getTargetSelect,
  queryDetailPopup,
} from '@/core/mocks/detailSearch';
import {
  createBook,
  createSearchResponse,
  getRequestedUrls,
  rejectWithStatus,
  resolveWith,
  stubKakaoAdapter,
} from '@/core/mocks/kakaoAdapter';
import { createPendingResponse } from '@/core/mocks/pendingResponse';
import { renderRoutes } from '@/core/mocks/renderRoutes';
import {
  getInput,
  getStoredHistories,
  queryHistoryList,
  search,
  setStoredHistories,
} from '@/core/mocks/searchHistory';
import { waitForIdle } from '@/core/mocks/waitForIdle';

const ERROR_MESSAGE = '검색 결과를 불러오지 못했습니다.';

const respondWithBook = resolveWith(
  createSearchResponse({ documents: [createBook()], isEnd: true }),
);

const renderSearch = ({ path = '/search' } = {}) => {
  const adapter = stubKakaoAdapter(respondWithBook);
  const router = renderRoutes({ initialEntries: [path] });

  return { adapter, router, user: userEvent.setup() };
};

const renderOpenPopup = async (
  options?: Parameters<typeof renderSearch>[0],
) => {
  const rendered = renderSearch(options);
  await rendered.user.click(getDetailTrigger());

  return rendered;
};

const setPageSize = ({
  scrollWidth,
  scrollHeight,
}: Pick<Element, 'scrollWidth' | 'scrollHeight'>) => {
  const { documentElement } = document;
  vi.spyOn(documentElement, 'clientWidth', 'get').mockReturnValue(1425);
  vi.spyOn(documentElement, 'clientHeight', 'get').mockReturnValue(885);
  vi.spyOn(documentElement, 'scrollWidth', 'get').mockReturnValue(scrollWidth);
  vi.spyOn(documentElement, 'scrollHeight', 'get').mockReturnValue(
    scrollHeight,
  );
};

const getRequestedConditions = ({
  adapter,
}: Pick<ReturnType<typeof renderSearch>, 'adapter'>) =>
  getRequestedUrls(adapter).map(({ searchParams }) => [
    searchParams.get('query'),
    searchParams.get('target'),
  ]);

const getAddress = ({
  router,
}: Pick<ReturnType<typeof renderSearch>, 'router'>) => {
  const { location } = router.state;

  return Object.fromEntries(new URLSearchParams(location.search));
};

const getCountText = () =>
  screen.getByText(
    (_, element) =>
      element?.tagName === 'P' &&
      element.textContent === '도서 검색 결과 총 1건',
  );

const expectClosed = () => {
  expect(queryDetailPopup()).not.toBeInTheDocument();
  expect(getDetailTrigger()).toHaveAttribute('aria-expanded', 'false');
};

describe('상세 검색 팝업', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('"상세검색"을 누르면 "제목"과 빈 입력창이 있는 팝업을 열고 입력창에 포커스를 둡니다', async () => {
    const { user } = renderSearch();
    expectClosed();
    expect(getDetailTrigger()).toHaveAttribute('aria-haspopup', 'dialog');

    await user.click(getDetailTrigger());

    expect(getDetailPopup()).toBeVisible();
    expect(getDetailTrigger()).toHaveAttribute('aria-expanded', 'true');
    expect(getTargetSelect()).toHaveTextContent('제목');
    expect(getDetailInput()).toHaveValue('');
    expect(getDetailInput()).toHaveAttribute('placeholder', '검색어 입력');
    expect(getDetailInput()).toHaveFocus();
  });

  it('조건과 입력창만 이름이 있는 묶음 하나에 두고, "검색하기"는 묶음 밖의 같은 폼에 둡니다', async () => {
    await renderOpenPopup();

    const group = screen.getByRole('group', { name: '검색 조건과 검색어' });

    expect(group.tagName).toBe('FIELDSET');
    expect(screen.getByText('검색 조건과 검색어')).toHaveClass('sr-only');
    expect(group).toContainElement(getTargetSelect());
    expect(group).toContainElement(getDetailInput());
    expect(group).not.toContainElement(getDetailSubmitButton());
    expect(getDetailSubmitButton().closest('form')).toContainElement(group);
  });

  it('조건을 누르면 고르지 않은 두 조건을 보여 주고, 골라도 팝업과 입력한 글자가 남습니다', async () => {
    const { adapter, user } = await renderOpenPopup();
    await user.type(getDetailInput(), '민음사');

    await user.click(getTargetSelect());
    expect(
      screen.getAllByRole('option').map(({ textContent }) => textContent),
    ).toEqual(['저자명', '출판사']);
    await user.click(screen.getByRole('option', { name: '출판사' }));

    expect(getDetailPopup()).toBeVisible();
    expect(getTargetSelect()).toHaveTextContent('출판사');
    expect(getDetailInput()).toHaveValue('민음사');
    expect(adapter).not.toHaveBeenCalled();
  });

  it.each([
    ['X 버튼', () => userEvent.click(getDetailCloseButton())],
    ['Escape', () => userEvent.keyboard('{Escape}')],
    ['"상세검색"', () => userEvent.click(getDetailTrigger())],
  ])(
    '%s로 닫으면 "상세검색"에 포커스를 두고 결과를 그대로 두며 입력을 버립니다',
    async (_, close) => {
      const { adapter, router, user } = await renderOpenPopup({
        path: '/search?query=a',
      });
      await screen.findByRole('listitem');
      await user.type(getDetailInput(), '버릴 글자');

      await close();

      expectClosed();
      expect(getDetailTrigger()).toHaveFocus();
      expect(screen.getByRole('listitem')).toBeInTheDocument();
      expect(getAddress({ router })).toEqual({ query: 'a' });
      expect(adapter).toHaveBeenCalledTimes(1);

      await user.click(getDetailTrigger());
      expect(getDetailInput()).toHaveValue('');
    },
  );

  it('바깥을 클릭하면 닫고 클릭한 곳에 포커스를 두며 결과를 그대로 둡니다', async () => {
    const { adapter, user } = await renderOpenPopup({
      path: '/search?query=a',
    });
    await screen.findByRole('listitem');

    await user.click(screen.getByRole('button', { name: /상세보기/ }));

    expectClosed();
    expect(screen.getByRole('button', { name: /상세보기/ })).toHaveFocus();

    await user.click(getDetailTrigger());
    await user.click(getInput());

    expectClosed();
    expect(getInput()).toHaveFocus();
    expect(screen.getByRole('listitem')).toBeInTheDocument();
    expect(adapter).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['세로', { clientX: 1433, clientY: 400 }],
    ['가로', { clientX: 400, clientY: 893 }],
  ])(
    '페이지의 %s 스크롤바를 누르면 조건 목록이 열려 있어도 팝업, 검색어, 조건이 남습니다',
    async (_, point) => {
      const { user } = await renderOpenPopup();
      await user.type(getDetailInput(), '민음사');
      await user.click(getTargetSelect());
      await user.click(screen.getByRole('option', { name: '출판사' }));
      await user.click(getTargetSelect());
      setPageSize({ scrollWidth: 1600, scrollHeight: 2000 });

      fireEvent.mouseDown(document.documentElement, point);

      expect(getDetailPopup()).toBeVisible();
      expect(getDetailInput()).toHaveValue('민음사');
      expect(getTargetSelect()).toHaveTextContent('출판사');
    },
  );

  it.each([
    [
      '스크롤바 옆의 본문',
      { scrollWidth: 1600, scrollHeight: 2000 },
      { clientX: 1424, clientY: 884 },
    ],
    [
      '스크롤바 없이 비워 둔 자리',
      { scrollWidth: 1425, scrollHeight: 885 },
      { clientX: 1433, clientY: 400 },
    ],
  ])('%s를 누르면 팝업을 닫습니다', async (_, pageSize, point) => {
    await renderOpenPopup();
    setPageSize(pageSize);

    fireEvent.mouseDown(document.documentElement, point);

    expectClosed();
  });

  it('"상세검색"을 감싼 여백을 누르면 닫습니다', async () => {
    const { user } = await renderOpenPopup();
    const searchBox = screen.getByRole('search').parentElement;
    const [, triggerWrapper] = searchBox?.children ?? [];
    expect(triggerWrapper).toContainElement(getDetailTrigger());
    expect(triggerWrapper).not.toBe(getDetailTrigger());

    await user.click(triggerWrapper);

    expectClosed();
  });

  it('검색기록이 열린 채 "상세검색"을 누르면 검색기록을 닫고 팝업을 엽니다', async () => {
    setStoredHistories({ histories: ['첫째'] });
    const { user } = renderSearch();
    await user.click(getInput());
    expect(queryHistoryList()).toBeVisible();

    await user.click(getDetailTrigger());

    expect(queryHistoryList()).not.toBeInTheDocument();
    expect(getDetailPopup()).toBeVisible();
  });

  it('조건 목록이 열려 있을 때 Escape는 목록만 닫고, 한 번 더 누르면 팝업을 닫습니다', async () => {
    const { user } = await renderOpenPopup();
    await user.click(getTargetSelect());

    await user.keyboard('{Escape}');

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(getDetailPopup()).toBeVisible();
    expect(getTargetSelect()).toHaveFocus();

    await user.keyboard('{Escape}');
    expectClosed();
    expect(getDetailTrigger()).toHaveFocus();
  });

  it('Tab은 팝업 안에서 닫기, 조건, 입력창, "검색하기" 순서로 돕니다', async () => {
    const { user } = await renderOpenPopup();
    const tabStops = [
      getDetailCloseButton(),
      getTargetSelect(),
      getDetailInput(),
      getDetailSubmitButton(),
    ];

    await user.tab();
    expect(getDetailSubmitButton()).toHaveFocus();

    for (const tabStop of tabStops) {
      await user.tab();
      expect(tabStop).toHaveFocus();
    }

    for (const tabStop of tabStops.slice(0, -1).reverse()) {
      await user.tab({ shift: true });
      expect(tabStop).toHaveFocus();
    }

    await user.tab({ shift: true });
    expect(getDetailSubmitButton()).toHaveFocus();
  });

  it('조건 목록이 열려 있을 때 Tab은 고르지 않고 목록을 닫은 뒤 입력창으로 갑니다', async () => {
    const { user } = await renderOpenPopup();
    await user.click(getTargetSelect());
    await user.keyboard('{ArrowDown}');

    await user.tab();

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(getTargetSelect()).toHaveTextContent('제목');
    expect(getDetailInput()).toHaveFocus();
  });

  it('팝업의 빈 곳을 누른 뒤에도 Tab은 팝업 안에서 움직이고 Escape로 닫힙니다', async () => {
    const { user } = await renderOpenPopup();
    await user.click(getDetailPopup());
    await user.tab({ shift: true });
    expect(getDetailSubmitButton()).toHaveFocus();
    await user.click(getDetailPopup());
    await user.tab();
    expect(getDetailCloseButton()).toHaveFocus();

    await user.click(getDetailPopup());
    await user.keyboard('{Escape}');

    expectClosed();
  });

  it.each(['Escape', 'Tab'])(
    '한글을 조합하는 중의 %s는 직접 처리하지 않고 브라우저에 맡깁니다',
    async (key) => {
      await renderOpenPopup();

      const isLeftToBrowser = fireEvent.keyDown(getDetailInput(), {
        key,
        isComposing: true,
      });

      expect(isLeftToBrowser).toBe(true);
      expect(getDetailPopup()).toBeVisible();
      expect(getDetailInput()).toHaveFocus();
    },
  );
});

describe('상세 검색 실행', () => {
  it.each([
    ['제목', 'title'],
    ['저자명', 'person'],
    ['출판사', 'publisher'],
  ])(
    '%s 조건으로 "검색하기"를 누르면 팝업을 닫고 target=%s로 요청합니다',
    async (label, target) => {
      const { adapter, router, user } = await renderOpenPopup();

      if (label !== '제목') {
        await user.click(getTargetSelect());
        await user.click(screen.getByRole('option', { name: label }));
      }

      await user.type(getDetailInput(), '  하루키 단편  ');
      await user.click(getDetailSubmitButton());

      expectClosed();
      await screen.findByRole('listitem');
      expect(getRequestedConditions({ adapter })).toEqual([
        ['하루키 단편', target],
      ]);
      expect(getAddress({ router })).toEqual({ query: '하루키 단편', target });

      await user.click(getDetailTrigger());
      expect(getTargetSelect()).toHaveTextContent(label);
      expect(getDetailInput()).toHaveValue('하루키 단편');
    },
  );

  it('키보드만으로 조건을 고르고 Enter로 검색하면 결과 영역을 거쳐 건수 문구로 포커스를 옮깁니다', async () => {
    const { respond, settleAll } = createPendingResponse();
    const { adapter, router, user } = renderSearch();
    adapter.mockImplementation(respond(respondWithBook));
    const navigated = vi.fn();
    router.subscribe(navigated);
    act(() => getDetailTrigger().focus());
    await user.keyboard('{Enter}');
    await user.tab({ shift: true });
    await user.keyboard('{Enter}{Enter}');
    expect(getTargetSelect()).toHaveTextContent('저자명');
    await user.tab();

    await user.keyboard('하루키{Enter}');

    expectClosed();
    expect(screen.getByRole('region', { name: '검색 결과' })).toHaveFocus();
    await settleAll();
    await waitFor(() => expect(getCountText()).toHaveFocus());
    expect(getRequestedConditions({ adapter })).toEqual([['하루키', 'person']]);
    expect(navigated).toHaveBeenCalledTimes(1);
  });

  it.each(['', '   '])(
    '입력창이 "%s"이면 요청하지 않고 팝업을 둔 채 입력창에 포커스를 둡니다',
    async (text) => {
      const { adapter, router, user } = await renderOpenPopup();

      if (text) await user.type(getDetailInput(), text);

      await user.click(getDetailSubmitButton());

      expect(getDetailPopup()).toBeVisible();
      expect(getDetailInput()).toHaveFocus();

      await user.keyboard('{Enter}');

      expect(getDetailPopup()).toBeVisible();
      expect(getAddress({ router })).toEqual({});
      expect(adapter).not.toHaveBeenCalled();
    },
  );

  it('실행하면 전체 검색창을 비우고 검색기록에 남기지 않습니다', async () => {
    const { user } = renderSearch();
    await search({ query: '전체' });
    await screen.findByRole('listitem');
    await user.type(getInput(), ' 고치던 글자');

    await user.click(getDetailTrigger());
    await user.type(getDetailInput(), '상세{Enter}');

    await waitFor(() => expect(getInput()).toHaveValue(''));
    expect(getStoredHistories()).toEqual(['전체']);
  });

  it('전체 검색을 하면 조건 없이 요청하고 팝업을 "제목"과 빈 입력창으로 되돌립니다', async () => {
    const { adapter, router, user } = renderSearch({
      path: '/search?query=상세&target=person',
    });
    await screen.findByRole('listitem');

    await search({ query: '전체' });

    await waitFor(() => expect(adapter).toHaveBeenCalledTimes(2));
    expect(getRequestedConditions({ adapter })[1]).toEqual(['전체', null]);
    expect(getAddress({ router })).toEqual({ query: '전체' });
    await user.click(getDetailTrigger());
    expect(getTargetSelect()).toHaveTextContent('제목');
    expect(getDetailInput()).toHaveValue('');
  });

  it('상세 검색 주소로 들어오면 전체 검색창은 비고 팝업에는 적용된 조건과 검색어가 보입니다', async () => {
    await renderOpenPopup({ path: '/search?query=%20하루키%20&target=person' });

    await screen.findByRole('listitem');

    expect(getInput()).toHaveValue('');
    expect(getTargetSelect()).toHaveTextContent('저자명');
    expect(getDetailInput()).toHaveValue('하루키');
  });

  it('검색어 없이 조건만 있는 주소로 들어오면 팝업에는 "제목"과 빈 입력창이 보입니다', async () => {
    const { adapter } = await renderOpenPopup({
      path: '/search?target=person',
    });

    expect(getTargetSelect()).toHaveTextContent('제목');
    expect(getDetailInput()).toHaveValue('');
    expect(adapter).not.toHaveBeenCalled();
  });

  it('뒤로 가면 이전 조건이 팝업에 보입니다', async () => {
    const { router, user } = await renderOpenPopup({
      path: '/search?query=첫째&target=publisher',
    });
    await user.clear(getDetailInput());
    await user.type(getDetailInput(), '둘째{Enter}');
    await user.click(getDetailTrigger());
    expect(getDetailInput()).toHaveValue('둘째');

    await act(() => router.navigate(-1));

    expectClosed();
    await user.click(getDetailTrigger());
    expect(getTargetSelect()).toHaveTextContent('출판사');
    expect(getDetailInput()).toHaveValue('첫째');
  });

  it.each([
    ['"검색하기"', () => userEvent.click(getDetailSubmitButton())],
    ['Enter', () => userEvent.type(getDetailInput(), '{Enter}')],
  ])(
    '실패한 조건과 검색어 그대로 %s를 누르면 팝업을 닫고 한 번만 다시 요청합니다',
    async (_, submit) => {
      const { adapter, user } = renderSearch();
      adapter.mockImplementation(rejectWithStatus(HttpStatusCode.Unauthorized));
      await user.click(getDetailTrigger());
      await user.type(getDetailInput(), '하루키{Enter}');
      await screen.findByText(ERROR_MESSAGE);
      expect(adapter).toHaveBeenCalledTimes(1);
      adapter.mockImplementation(respondWithBook);

      await user.click(getDetailTrigger());
      await submit();

      expectClosed();
      expect(await screen.findByRole('listitem')).toBeInTheDocument();
      await waitFor(() => expect(getCountText()).toHaveFocus());
      await waitForIdle();
      expect(getRequestedConditions({ adapter })).toEqual([
        ['하루키', 'title'],
        ['하루키', 'title'],
      ]);
    },
  );

  it('실패한 뒤 검색어는 그대로 두고 조건만 바꾸면 바꾼 조건으로 한 번 요청합니다', async () => {
    const { adapter, user } = renderSearch();
    adapter.mockImplementation(rejectWithStatus(HttpStatusCode.Unauthorized));
    await user.click(getDetailTrigger());
    await user.type(getDetailInput(), '하루키{Enter}');
    await screen.findByText(ERROR_MESSAGE);
    adapter.mockImplementation(respondWithBook);

    await user.click(getDetailTrigger());
    await user.click(getTargetSelect());
    await user.click(screen.getByRole('option', { name: '저자명' }));
    await user.click(getDetailSubmitButton());

    await screen.findByRole('listitem');
    await waitForIdle();
    expect(getRequestedConditions({ adapter })).toEqual([
      ['하루키', 'title'],
      ['하루키', 'person'],
    ]);
  });
});
