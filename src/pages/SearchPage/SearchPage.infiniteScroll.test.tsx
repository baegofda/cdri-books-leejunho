import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HttpStatusCode, type InternalAxiosRequestConfig } from 'axios';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  setListEndDistance,
  setListEndVisible,
} from '@/core/mocks/intersectionObserver';
import {
  createBook,
  createSearchResponse,
  getRequestedUrls,
  rejectWithNetworkError,
  rejectWithStatus,
  resolveWith,
  stubKakaoAdapter,
} from '@/core/mocks/kakaoAdapter';
import { createPendingResponse } from '@/core/mocks/pendingResponse';
import { renderRoutes } from '@/core/mocks/renderRoutes';
import type {
  LastPageParams,
  RequestedPagesParams,
} from '@/core/mocks/types/searchPages';
import { waitForIdle } from '@/core/mocks/waitForIdle';

const LOADING_MESSAGE = '다음 결과를 불러오는 중입니다.';
const ERROR_MESSAGE = '다음 결과를 불러오지 못했습니다.';
const RETRY_NAME = '다시 시도';
const SIX_MINUTES_MS = 6 * 60 * 1000;

const respondWithLastPage =
  ({ lastPage }: LastPageParams) =>
  (config: InternalAxiosRequestConfig) => {
    const { page, query } = config.params;
    const documents = Array.from({ length: 10 }, (_, index) => {
      const order = (page - 1) * 10 + index + 1;

      return createBook({
        title: `${query} ${order}`,
        isbn: `${query}-${order}`,
      });
    });

    return resolveWith(
      createSearchResponse({
        documents,
        totalCount: 1234,
        isEnd: page >= lastPage,
      }),
    )(config);
  };

const respondWithPages = respondWithLastPage({ lastPage: 100 });

const failAfterFirstPage = (config: InternalAxiosRequestConfig) =>
  config.params.page === 1
    ? respondWithPages(config)
    : rejectWithStatus(HttpStatusCode.TooManyRequests)(config);

const flushMicrotasks = async () => {
  for (let count = 0; count < 50; count += 1) {
    await Promise.resolve();
  }
};

const scrollToEnd = () =>
  act(async () => {
    setListEndVisible({ isVisible: true });
  });

const scrollAwayFromEnd = () =>
  act(async () => {
    setListEndVisible({ isVisible: false });
  });

const getPages = ({ adapter }: RequestedPagesParams) =>
  getRequestedUrls(adapter).map((url) => Number(url.searchParams.get('page')));

const getItems = () => screen.getAllByRole('listitem');

const getRetryButton = () => screen.getByRole('button', { name: RETRY_NAME });

const renderFirstPage = async (
  respond: Parameters<typeof stubKakaoAdapter>[0] = respondWithPages,
) => {
  const adapter = stubKakaoAdapter(respond);
  const router = renderRoutes({ initialEntries: ['/search?query=첫째'] });
  await screen.findAllByRole('listitem');

  return { adapter, router, user: userEvent.setup() };
};

const renderNextPageError = async () => {
  const rendered = await renderFirstPage(failAfterFirstPage);
  await scrollToEnd();
  await screen.findByRole('alert');

  return rendered;
};

describe('다음 10권 불러오기', () => {
  const consoleError = vi.spyOn(console, 'error');

  beforeEach(() => {
    consoleError.mockClear();
  });

  afterEach(() => {
    vi.useRealTimers();
    expect(consoleError).not.toHaveBeenCalled();
  });

  it('목록 끝이 보이기 전에는 요청하지 않고, 보이면 로딩을 보여 준 뒤 이어 붙입니다', async () => {
    const { adapter } = await renderFirstPage();
    await waitForIdle();
    expect(getPages({ adapter })).toEqual([1]);
    const { respond, settleAll } = createPendingResponse();
    adapter.mockImplementation(respond(respondWithPages));

    await scrollToEnd();

    expect(await screen.findByRole('status')).toHaveTextContent(
      LOADING_MESSAGE,
    );
    expect(getItems()).toHaveLength(10);
    expect(screen.getByText('1,234')).toBeInTheDocument();
    await scrollAwayFromEnd();
    await settleAll();

    await waitFor(() => expect(getItems()).toHaveLength(20));
    expect(screen.getByText('첫째 20')).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    await waitForIdle();
    expect(document.body).toHaveFocus();
    expect(getPages({ adapter })).toEqual([1, 2]);
  });

  it('목록 끝이 계속 보이면 마지막 페이지까지 한 번씩만 요청하고 멈춥니다', async () => {
    const { adapter } = await renderFirstPage(
      respondWithLastPage({ lastPage: 4 }),
    );

    await scrollToEnd();

    await waitFor(() => expect(getItems()).toHaveLength(40));
    await scrollAwayFromEnd();
    await scrollToEnd();
    await waitForIdle();
    expect(getPages({ adapter })).toEqual([1, 2, 3, 4]);
  });

  it('is_end가 거짓이어도 50페이지 뒤에는 요청하지 않습니다', async () => {
    const { adapter } = await renderFirstPage((config) =>
      resolveWith(
        createSearchResponse({
          documents: [createBook({ isbn: `${config.params.page}` })],
        }),
      )(config),
    );

    await scrollToEnd();

    await waitFor(() => expect(getItems()).toHaveLength(50), { timeout: 5000 });
    await waitForIdle();
    expect(getPages({ adapter })).toEqual(
      Array.from({ length: 50 }, (_, index) => index + 1),
    );
  }, 10000);

  it('목록 끝이 화면 아래로 1px 벗어난 채 스크롤이 끝나도 이어서 불러옵니다', async () => {
    const { adapter } = await renderFirstPage(
      respondWithLastPage({ lastPage: 2 }),
    );

    await act(async () => {
      setListEndDistance({ distanceBelowViewport: 1 });
    });

    await waitFor(() => expect(getItems()).toHaveLength(20));
    expect(getPages({ adapter })).toEqual([1, 2]);
  });

  it('요청이 나간 뒤 로딩이 그려지기 전에 끝이 다시 보여도 그 요청을 취소하거나 다시 보내지 않습니다', async () => {
    const { adapter } = await renderFirstPage();
    const { respond, settleAll } = createPendingResponse();
    adapter.mockImplementation(respond(respondWithPages));

    await act(async () => {
      setListEndVisible({ isVisible: true });
      await flushMicrotasks();
      expect(getPages({ adapter })).toEqual([1, 2]);
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
      setListEndVisible({ isVisible: false });
      setListEndVisible({ isVisible: true });
      await flushMicrotasks();
      setListEndVisible({ isVisible: false });
    });
    await waitForIdle();

    expect(getPages({ adapter })).toEqual([1, 2]);
    const { calls } = adapter.mock;
    const [config] = calls[1];
    expect(config.signal?.aborted).toBe(false);

    await settleAll();
    await waitFor(() => expect(getItems()).toHaveLength(20));
  });

  it('이어 붙여도 펼친 줄은 그대로 두고, 같은 검색어로 다시 검색하면 접고 이어서 불러옵니다', async () => {
    const { adapter, user } = await renderFirstPage();
    const getStates = () =>
      screen
        .getAllByRole('button', { name: '상세보기' })
        .map((button) => button.getAttribute('aria-expanded'));
    const [firstButton] = screen.getAllByRole('button', { name: '상세보기' });
    await user.click(firstButton);
    const { respond, settleAll } = createPendingResponse();
    adapter.mockImplementation(respond(respondWithPages));

    await scrollToEnd();
    await waitFor(() => expect(getPages({ adapter })).toEqual([1, 2]));
    await scrollAwayFromEnd();
    await settleAll();

    await waitFor(() =>
      expect(getStates()).toEqual(['true', ...Array(19).fill('false')]),
    );

    await user.type(
      screen.getByRole('combobox', { name: '도서 검색어' }),
      '{Enter}',
    );
    await waitFor(() => expect(getStates()).toEqual(Array(20).fill('false')));
    await scrollToEnd();
    await waitFor(() => expect(getPages({ adapter })).toEqual([1, 2, 3]));
    await scrollAwayFromEnd();
    await settleAll();

    await waitFor(() => expect(getItems()).toHaveLength(30));
    expect(getPages({ adapter })).toEqual([1, 2, 3]);
  });

  it('실패하면 목록과 건수를 두고 안내하며 스크롤로는 다시 요청하지 않습니다', async () => {
    const { adapter } = await renderNextPageError();

    expect(screen.getByRole('alert')).toHaveTextContent(ERROR_MESSAGE);
    expect(getItems()).toHaveLength(10);
    expect(screen.getByText('1,234')).toBeInTheDocument();
    expect(document.body).toHaveFocus();

    await scrollAwayFromEnd();
    await scrollToEnd();
    await waitForIdle();

    expect(getPages({ adapter })).toEqual([1, 2]);
  });

  it('"다시 시도"가 성공하면 새로 붙은 첫 번째 책의 찜하기 버튼으로 포커스를 옮깁니다', async () => {
    const { adapter, user } = await renderNextPageError();
    const { respond, settleAll } = createPendingResponse();
    adapter.mockImplementation(respond(respondWithPages));

    await user.click(getRetryButton());

    expect(await screen.findByRole('status')).toHaveTextContent(
      LOADING_MESSAGE,
    );
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(document.body).toHaveFocus();
    await scrollAwayFromEnd();
    await settleAll();

    await waitFor(() => expect(getItems()).toHaveLength(20));
    const newItem = within(getItems()[10]);
    expect(newItem.getByText('첫째 11')).toBeInTheDocument();
    await waitFor(() =>
      expect(
        newItem.getByRole('button', { name: '첫째 11 찜하기' }),
      ).toHaveFocus(),
    );
    expect(getPages({ adapter })).toEqual([1, 2, 2]);
  });

  it('"다시 시도"로 이어 불러온 뒤 스크롤로 불러온 10권에는 포커스를 옮기지 않습니다', async () => {
    const { adapter, user } = await renderNextPageError();
    await scrollAwayFromEnd();
    adapter.mockImplementation(respondWithPages);
    await user.click(getRetryButton());
    await waitFor(() => expect(getItems()).toHaveLength(20));
    const favoriteButton = within(getItems()[10]).getByRole('button', {
      name: '첫째 11 찜하기',
    });
    await waitFor(() => expect(favoriteButton).toHaveFocus());
    act(() => favoriteButton.blur());
    const { respond, settleAll } = createPendingResponse();
    adapter.mockImplementation(respond(respondWithPages));

    await scrollToEnd();
    await waitFor(() => expect(getPages({ adapter })).toEqual([1, 2, 2, 3]));
    await scrollAwayFromEnd();
    await settleAll();

    await waitFor(() => expect(getItems()).toHaveLength(30));
    await waitForIdle();
    expect(document.body).toHaveFocus();
  });

  it('"다시 시도"가 다시 실패하면 "다시 시도" 버튼으로 포커스를 옮깁니다', async () => {
    const { adapter, user } = await renderNextPageError();
    const { respond, settleAll } = createPendingResponse();
    adapter.mockImplementation(respond(rejectWithNetworkError));
    await user.click(getRetryButton());
    await screen.findByRole('status');
    expect(document.body).toHaveFocus();

    await settleAll();
    await settleAll();
    await settleAll();

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    await waitFor(() => expect(getRetryButton()).toHaveFocus());
    expect(getPages({ adapter })).toEqual([1, 2, 2, 2, 2]);
  });

  it.each([
    ['성공해도', respondWithPages],
    ['실패해도', rejectWithStatus(HttpStatusCode.TooManyRequests)],
  ])(
    '기다리는 동안 다른 요소로 포커스를 옮겼으면 %s 가져오지 않습니다',
    async (_, settle) => {
      const { adapter, user } = await renderNextPageError();
      const { respond, settleAll } = createPendingResponse();
      adapter.mockImplementation(respond(settle));
      await user.click(getRetryButton());
      await screen.findByRole('status');
      const input = screen.getByRole('combobox', { name: '도서 검색어' });
      await user.click(input);

      await scrollAwayFromEnd();
      await settleAll();

      await waitFor(() =>
        expect(screen.queryByRole('status')).not.toBeInTheDocument(),
      );
      await waitForIdle();
      expect(input).toHaveFocus();
    },
  );

  it('기다리는 동안 다른 검색으로 떠났으면 그 화면의 포커스를 옮기지 않습니다', async () => {
    const { adapter, router, user } = await renderNextPageError();
    const { respond } = createPendingResponse();
    adapter.mockImplementation(respond(respondWithPages));
    await user.click(getRetryButton());
    await screen.findByRole('status');
    await scrollAwayFromEnd();
    adapter.mockImplementation(respondWithPages);

    await act(() => router.navigate('/search?query=둘째'));
    await screen.findByText('둘째 1');
    await scrollToEnd();
    await screen.findByText('둘째 11');
    await scrollAwayFromEnd();
    await waitForIdle();

    expect(document.body).toHaveFocus();
  });

  it('5분이 지난 목록을 다시 받는 동안에는 로딩을 보여 주며 다음 페이지를 요청하지 않고, 끝나면 이어 갑니다', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const { adapter, router } = await renderFirstPage();
    await act(() => router.navigate('/search?query=둘째'));
    await screen.findByText('둘째 1');
    vi.setSystemTime(Date.now() + SIX_MINUTES_MS);
    const { respond, settleAll } = createPendingResponse();
    adapter.mockImplementation(respond(respondWithPages));
    await act(() => router.navigate(-1));
    await waitFor(() => expect(getPages({ adapter })).toEqual([1, 1, 1]));

    await scrollToEnd();
    await waitForIdle();

    expect(getPages({ adapter })).toEqual([1, 1, 1]);
    const { calls } = adapter.mock;
    const [config] = calls[2];
    expect(config.signal?.aborted).toBe(false);
    expect(screen.getByRole('status')).toHaveTextContent(LOADING_MESSAGE);
    expect(getItems()).toHaveLength(10);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();

    await settleAll();

    await waitFor(() => expect(getPages({ adapter })).toEqual([1, 1, 1, 2]));
    await scrollAwayFromEnd();
    await settleAll();
    await waitFor(() => expect(getItems()).toHaveLength(20));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('마지막 페이지까지 받은 목록을 다시 받을 때는 로딩을 보여 주지 않습니다', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const { adapter, router } = await renderFirstPage(
      respondWithLastPage({ lastPage: 1 }),
    );
    await act(() => router.navigate('/search?query=둘째'));
    await screen.findByText('둘째 1');
    vi.setSystemTime(Date.now() + SIX_MINUTES_MS);
    const { respond, settleAll } = createPendingResponse();
    adapter.mockImplementation(respond(respondWithLastPage({ lastPage: 1 })));
    await act(() => router.navigate(-1));
    await waitFor(() => expect(getPages({ adapter })).toEqual([1, 1, 1]));
    await scrollToEnd();
    await waitForIdle();

    expect(getItems()).toHaveLength(10);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();

    await settleAll();
    await waitForIdle();
    expect(getPages({ adapter })).toEqual([1, 1, 1]);
  });

  it('실패한 목록으로 돌아와 다시 받는 동안에는 안내 대신 로딩을 보여 주고, 끝나면 이어서 불러옵니다', async () => {
    const { adapter, router, user } = await renderNextPageError();
    await scrollAwayFromEnd();
    adapter.mockImplementation(respondWithPages);
    await act(() => router.navigate('/search?query=둘째'));
    await screen.findByText('둘째 1');
    const { respond, settleAll } = createPendingResponse();
    adapter.mockImplementation(respond(respondWithPages));
    await act(() => router.navigate(-1));
    await waitFor(() => expect(getPages({ adapter })).toEqual([1, 2, 1, 1]));

    expect(screen.getByRole('status')).toHaveTextContent(LOADING_MESSAGE);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: RETRY_NAME }),
    ).not.toBeInTheDocument();
    expect(getItems()).toHaveLength(10);
    const [firstButton] = screen.getAllByRole('button', { name: '상세보기' });
    await user.click(firstButton);
    await scrollToEnd();
    await waitForIdle();
    expect(getPages({ adapter })).toEqual([1, 2, 1, 1]);
    const { calls } = adapter.mock;
    const [config] = calls[3];
    expect(config.signal?.aborted).toBe(false);

    await settleAll();
    await waitFor(() => expect(getPages({ adapter })).toEqual([1, 2, 1, 1, 2]));
    await scrollAwayFromEnd();
    await settleAll();

    await waitFor(() => expect(getItems()).toHaveLength(20));
    await waitForIdle();
    expect(firstButton).toHaveFocus();
  });

  it('목록을 다시 받다가 실패하면 안내 없이 목록을 두고 다음 10권을 이어서 불러옵니다', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const { adapter, router } = await renderFirstPage();
    await act(() => router.navigate('/search?query=둘째'));
    await screen.findByText('둘째 1');
    vi.setSystemTime(Date.now() + SIX_MINUTES_MS);
    adapter.mockImplementation(
      rejectWithStatus(HttpStatusCode.TooManyRequests),
    );
    await act(() => router.navigate(-1));
    await waitFor(() => expect(getPages({ adapter })).toEqual([1, 1, 1]));

    await waitFor(() =>
      expect(screen.queryByRole('status')).not.toBeInTheDocument(),
    );
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(getItems()).toHaveLength(10);

    adapter.mockImplementation(respondWithLastPage({ lastPage: 2 }));
    await scrollToEnd();

    await waitFor(() => expect(getItems()).toHaveLength(20));
    expect(getPages({ adapter })).toEqual([1, 1, 1, 2]);
  });

  it('목록을 다시 받는 요청과 다음 10권 요청이 모두 실패하면 한 번씩만 요청하고 안내합니다', async () => {
    const { adapter, router } = await renderNextPageError();
    await scrollAwayFromEnd();
    adapter.mockImplementation(respondWithPages);
    await act(() => router.navigate('/search?query=둘째'));
    await screen.findByText('둘째 1');
    adapter.mockImplementation(
      rejectWithStatus(HttpStatusCode.TooManyRequests),
    );
    await scrollToEnd();
    await screen.findByRole('alert');
    const { calls } = adapter.mock;
    const previousCount = calls.length;

    await act(() => router.navigate(-1));
    await waitFor(() =>
      expect(getPages({ adapter }).slice(previousCount)).toEqual([1, 2]),
    );
    expect(await screen.findByRole('alert')).toHaveTextContent(ERROR_MESSAGE);
    await waitForIdle();

    expect(getPages({ adapter }).slice(previousCount)).toEqual([1, 2]);
    expect(getItems()).toHaveLength(10);
  });
});
