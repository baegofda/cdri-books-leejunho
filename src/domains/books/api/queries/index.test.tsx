import {
  focusManager,
  onlineManager,
  type QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { CanceledError, HttpStatusCode } from 'axios';
import type { PropsWithChildren } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { queryClient } from '@/core/lib/queryClient';
import {
  createSearchResponse,
  getRequestedUrls,
  rejectWithNetworkError,
  rejectWithStatus,
  resolveWith,
  stubKakaoAdapter,
} from '@/core/mocks/kakaoAdapter';
import { SEARCH_TARGETS } from '@/domains/books/api/constants';
import { useBookSearchQuery } from '@/domains/books/api/queries';
import type { BookSearchCondition } from '@/domains/books/api/types';

const createWrapper =
  (client: QueryClient) =>
  ({ children }: PropsWithChildren) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );

const renderSearchQuery = (condition: BookSearchCondition) =>
  renderHook((props) => useBookSearchQuery(props), {
    initialProps: condition,
    wrapper: createWrapper(queryClient),
  });

const FIVE_MINUTES_MS = 5 * 60 * 1000;

const focusWindow = () =>
  act(async () => {
    focusManager.setFocused(false);
    focusManager.setFocused(true);
    await new Promise((resolve) => setTimeout(resolve, 0));
  });

describe('useBookSearchQuery', () => {
  const defaultOptions = queryClient.getDefaultOptions();

  beforeEach(() => {
    queryClient.setDefaultOptions({
      queries: { ...defaultOptions.queries, retryDelay: 0 },
    });
  });

  afterEach(() => {
    queryClient.clear();
    onlineManager.setOnline(true);
    focusManager.setFocused(undefined);
    vi.useRealTimers();
    queryClient.setDefaultOptions(defaultOptions);
  });

  it.each(['', '   '])('검색어가 "%s"이면 요청하지 않습니다', (query) => {
    const adapter = stubKakaoAdapter(resolveWith(createSearchResponse()));

    const { result } = renderSearchQuery({ query });

    expect(result.current.fetchStatus).toBe('idle');
    expect(adapter).not.toHaveBeenCalled();
  });

  it('앞뒤 공백을 지운 검색어와 조건으로 요청합니다', async () => {
    const adapter = stubKakaoAdapter(resolveWith(createSearchResponse()));

    const { result } = renderSearchQuery({
      query: '  하루키  ',
      target: SEARCH_TARGETS.PERSON,
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    const [url] = getRequestedUrls(adapter);

    expect(url.searchParams.get('query')).toBe('하루키');
    expect(url.searchParams.get('target')).toBe('person');
  });

  it('is_end가 참이면 다음 페이지가 없습니다', async () => {
    stubKakaoAdapter(resolveWith(createSearchResponse({ isEnd: true })));

    const { result } = renderSearchQuery({ query: '하루키' });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.hasNextPage).toBe(false);
  });

  it('is_end가 거짓이어도 50페이지까지만 요청합니다', async () => {
    const adapter = stubKakaoAdapter(resolveWith(createSearchResponse()));

    const { result } = renderSearchQuery({ query: '하루키' });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.hasNextPage).toBe(true);

    for (let page = 2; page <= 50; page += 1) {
      await act(() => result.current.fetchNextPage());
    }
    await waitFor(() => expect(result.current.hasNextPage).toBe(false));
    await act(() => result.current.fetchNextPage());

    const pages = getRequestedUrls(adapter).map((url) =>
      Number(url.searchParams.get('page')),
    );

    expect(pages).toEqual(Array.from({ length: 50 }, (_, index) => index + 1));
  });

  it.each([
    HttpStatusCode.BadRequest,
    HttpStatusCode.Unauthorized,
    HttpStatusCode.TooManyRequests,
  ])('%i 응답은 다시 시도하지 않습니다', async (status) => {
    const adapter = stubKakaoAdapter(rejectWithStatus(status));

    const { result } = renderSearchQuery({ query: '하루키' });
    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(adapter).toHaveBeenCalledTimes(1);
    expect(result.current.error).toHaveProperty('response.status', status);
  });

  it.each([
    ['500 응답', rejectWithStatus(HttpStatusCode.InternalServerError)],
    ['503 응답', rejectWithStatus(HttpStatusCode.ServiceUnavailable)],
    ['네트워크 오류', rejectWithNetworkError],
  ])('%s는 2번 다시 시도한 뒤 실패합니다', async (_, respond) => {
    const adapter = stubKakaoAdapter(respond);

    const { result } = renderSearchQuery({ query: '하루키' });
    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(adapter).toHaveBeenCalledTimes(3);
  });

  it('검색어가 바뀌면 이전 요청을 취소하고 실패나 재시도로 잇지 않습니다', async () => {
    const respond = resolveWith(createSearchResponse());
    const adapter = stubKakaoAdapter((config) => {
      if (config.params.query !== '하루키') return respond(config);

      const { signal } = config;

      return new Promise((_, reject) => {
        signal?.addEventListener?.('abort', () =>
          reject(new CanceledError(undefined, undefined, config)),
        );
      });
    });

    const { result, rerender } = renderSearchQuery({ query: '하루키' });
    await waitFor(() => expect(adapter).toHaveBeenCalledTimes(1));
    rerender({ query: '파이썬' });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    const [[canceledConfig]] = adapter.mock.calls;

    expect(canceledConfig.signal?.aborted).toBe(true);
    expect(adapter).toHaveBeenCalledTimes(2);
    const statuses = queryClient
      .getQueryCache()
      .getAll()
      .map(({ state }) => state.status);

    expect(statuses).not.toContain('error');
  });

  it('오프라인이어도 요청을 보내고 2번 다시 시도한 뒤 실패합니다', async () => {
    const adapter = stubKakaoAdapter(rejectWithNetworkError);
    onlineManager.setOnline(false);

    const { result } = renderSearchQuery({ query: '하루키' });
    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(adapter).toHaveBeenCalledTimes(3);
  });

  it('같은 조건은 5분 전에는 다시 요청하지 않고 지난 뒤에 요청합니다', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const startedAt = Date.now();
    const adapter = stubKakaoAdapter(resolveWith(createSearchResponse()));
    const { result, unmount } = renderSearchQuery({ query: '하루키' });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    unmount();

    vi.setSystemTime(startedAt + FIVE_MINUTES_MS - 1);
    const second = renderSearchQuery({ query: '하루키' });

    expect(queryClient.isFetching()).toBe(0);
    expect(adapter).toHaveBeenCalledTimes(1);
    second.unmount();

    vi.setSystemTime(startedAt + FIVE_MINUTES_MS + 1);
    renderSearchQuery({ query: '하루키' });

    await waitFor(() => expect(adapter).toHaveBeenCalledTimes(2));
  });

  it('5분이 지난 뒤 창에 포커스가 돌아와도 다시 요청하지 않습니다', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const adapter = stubKakaoAdapter(resolveWith(createSearchResponse()));
    const { result } = renderSearchQuery({ query: '하루키' });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    vi.setSystemTime(Date.now() + FIVE_MINUTES_MS + 1);
    await focusWindow();

    expect(adapter).toHaveBeenCalledTimes(1);
  });

  it('실패한 검색은 창에 포커스가 돌아와도 다시 요청하지 않습니다', async () => {
    const adapter = stubKakaoAdapter(
      rejectWithStatus(HttpStatusCode.Unauthorized),
    );
    const { result } = renderSearchQuery({ query: '하루키' });
    await waitFor(() => expect(result.current.isError).toBe(true));

    await focusWindow();

    expect(adapter).toHaveBeenCalledTimes(1);
  });
});
