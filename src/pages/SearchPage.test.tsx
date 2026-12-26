import { onlineManager } from '@tanstack/react-query';
import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  type AxiosResponse,
  HttpStatusCode,
  type InternalAxiosRequestConfig,
} from 'axios';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  createBook,
  createSearchResponse,
  getRequestedUrls,
  rejectWithNetworkError,
  rejectWithStatus,
  resolveWith,
  stubKakaoAdapter,
} from '@/core/mocks/kakaoAdapter';
import { renderRoutes } from '@/core/mocks/renderRoutes';

const createBooks = (count: number) =>
  Array.from({ length: count }, (_, index) =>
    createBook({ title: `책 ${index + 1}`, isbn: `${index}` }),
  );

const respondWithBooks = (documents = createBooks(10), totalCount = 1234) =>
  resolveWith(createSearchResponse({ documents, totalCount }));

const createPendingResponse = () => {
  const settlers: (() => void)[] = [];
  const respond =
    (settle: (config: InternalAxiosRequestConfig) => Promise<AxiosResponse>) =>
    (config: InternalAxiosRequestConfig) =>
      new Promise<AxiosResponse>((resolve, reject) => {
        settlers.push(() => {
          settle(config).then(resolve, reject);
        });
      });
  const settleAll = () =>
    act(async () => {
      settlers.splice(0).forEach((settle) => settle());
      await new Promise((resolve) => setTimeout(resolve, 10));
    });

  return { respond, settleAll };
};

const getInput = () => screen.getByRole('textbox', { name: '도서 검색어' });

const getResultRegion = () => screen.getByRole('region', { name: '검색 결과' });

const getCountText = (count: string) =>
  within(getResultRegion()).getByText(
    (_, element) =>
      element?.tagName === 'P' &&
      element.textContent === `도서 검색 결과 총 ${count}건`,
  );

const getSearch = ({ state }: ReturnType<typeof renderRoutes>) =>
  new URLSearchParams(state.location.search);

const search = async (query: string) => {
  const user = userEvent.setup();
  await user.clear(getInput());
  await user.type(getInput(), `${query}{Enter}`);

  return user;
};

const ERROR_MESSAGE = '검색 결과를 불러오지 못했습니다.';
const EMPTY_MESSAGE = '검색된 결과가 없습니다.';

describe('전체 검색', () => {
  afterEach(() => {
    onlineManager.setOnline(true);
  });

  it('처음에는 빈 상태이고 요청하지 않으며 입력하는 동안에도 요청하지 않습니다', async () => {
    const adapter = stubKakaoAdapter(respondWithBooks());
    renderRoutes({ initialEntries: ['/search'] });
    const user = userEvent.setup();

    expect(getCountText('0')).toBeInTheDocument();
    expect(screen.getByText(EMPTY_MESSAGE)).toBeInTheDocument();
    expect(getInput()).toHaveAttribute('placeholder', '검색어를 입력하세요');
    expect(screen.getByRole('search')).toContainElement(getInput());

    await user.type(getInput(), '하루키');

    expect(adapter).not.toHaveBeenCalled();
  });

  it('Enter로 검색하면 주소, 건수, 책 10권을 보여 주고 건수 문구에 포커스를 둡니다', async () => {
    const adapter = stubKakaoAdapter(respondWithBooks());
    const router = renderRoutes({ initialEntries: ['/search'] });

    await search('  하루키  ');

    expect(await screen.findAllByRole('listitem')).toHaveLength(10);
    await waitFor(() => expect(getCountText('1,234')).toHaveFocus());
    expect(getInput()).toHaveValue('하루키');
    expect(getSearch(router).get('query')).toBe('하루키');
    expect(adapter).toHaveBeenCalledTimes(1);
    const [url] = getRequestedUrls(adapter);
    expect(url.searchParams.get('query')).toBe('하루키');
    expect(url.searchParams.has('target')).toBe(false);
  });

  it('화면 제목 아래에 검색어 입력, 검색 결과, 책 목록 제목을 차례로 둡니다', async () => {
    stubKakaoAdapter(respondWithBooks());
    renderRoutes({ initialEntries: ['/search?query=a'] });
    await screen.findAllByRole('listitem');

    const headings = screen
      .getAllByRole('heading')
      .map(({ tagName, textContent }) => [tagName, textContent]);

    expect(headings).toEqual([
      ['H1', '도서 검색'],
      ['H2', '검색어 입력'],
      ['H2', '검색 결과'],
      ['H2', '책 목록'],
    ]);
  });

  it('결과가 없어도 건수 문구에 포커스를 둡니다', async () => {
    stubKakaoAdapter(respondWithBooks([], 0));
    renderRoutes({ initialEntries: ['/search'] });

    await search('없는 책');

    expect(await screen.findByText(EMPTY_MESSAGE)).toBeInTheDocument();
    await waitFor(() => expect(getCountText('0')).toHaveFocus());
  });

  it('공백뿐이면 요청하지 않고 보고 있던 결과와 주소를 둡니다', async () => {
    const adapter = stubKakaoAdapter(respondWithBooks());
    const router = renderRoutes({ initialEntries: ['/search?query=a'] });
    await screen.findAllByRole('listitem');

    await search('   ');

    expect(getInput()).toHaveFocus();
    expect(screen.getAllByRole('listitem')).toHaveLength(10);
    expect(getSearch(router).get('query')).toBe('a');
    expect(adapter).toHaveBeenCalledTimes(1);
  });

  it('Enter를 한 번 누르면 주소를 한 번만 바꾸고 한 번만 요청합니다', async () => {
    const adapter = stubKakaoAdapter(respondWithBooks());
    const router = renderRoutes({ initialEntries: ['/search'] });
    const user = userEvent.setup();
    const navigated = vi.fn();
    router.subscribe(navigated);

    await user.type(getInput(), '무라카미 하루키{Enter}');
    await screen.findAllByRole('listitem');

    expect(adapter).toHaveBeenCalledTimes(1);
    expect(navigated).toHaveBeenCalledTimes(1);
  });

  it('주소로 바로 들어오면 검색창과 결과가 주소를 따르고 포커스를 옮기지 않습니다', async () => {
    stubKakaoAdapter(respondWithBooks());
    renderRoutes({ initialEntries: ['/search?query=%20하루키%20'] });

    await screen.findAllByRole('listitem');

    expect(getInput()).toHaveValue('하루키');
    expect(document.body).toHaveFocus();
  });

  it('뒤로 가면 이전 검색어와 결과가 보이고 새로 요청하거나 포커스를 옮기지 않습니다', async () => {
    const adapter = stubKakaoAdapter((config) =>
      respondWithBooks(
        [createBook({ title: `${config.params.query}의 책` })],
        1,
      )(config),
    );
    const router = renderRoutes({ initialEntries: ['/search'] });
    await search('첫째');
    await screen.findByText('첫째의 책');
    await search('둘째');
    await screen.findByText('둘째의 책');

    act(() => getCountText('1').blur());

    await act(() => router.navigate(-1));

    expect(getInput()).toHaveValue('첫째');
    expect(screen.getByText('첫째의 책')).toBeInTheDocument();
    expect(document.body).toHaveFocus();
    expect(adapter).toHaveBeenCalledTimes(2);
  });

  it('캐시된 검색어나 같은 검색어로 다시 검색하면 새 요청 없이 건수 문구에 포커스를 둡니다', async () => {
    const adapter = stubKakaoAdapter(respondWithBooks());
    const router = renderRoutes({ initialEntries: ['/search'] });
    await search('첫째');
    await screen.findAllByRole('listitem');
    await search('둘째');
    await waitFor(() => expect(adapter).toHaveBeenCalledTimes(2));
    await screen.findAllByRole('listitem');

    await search('첫째');
    await waitFor(() => expect(getCountText('1,234')).toHaveFocus());
    await search('  첫째 ');

    await waitFor(() => expect(getCountText('1,234')).toHaveFocus());
    expect(getInput()).toHaveValue('첫째');
    expect(adapter).toHaveBeenCalledTimes(2);

    await act(() => router.navigate(-1));
    expect(getInput()).toHaveValue('둘째');
  });

  it('기다리는 동안 결과 영역에 포커스를 두고 로딩만 보여 준 뒤 건수 문구로 옮깁니다', async () => {
    const { respond, settleAll } = createPendingResponse();
    stubKakaoAdapter(respond(respondWithBooks()));
    renderRoutes({ initialEntries: ['/search'] });

    await search('하루키');

    expect(getResultRegion()).toHaveFocus();
    expect(screen.getByRole('status')).toHaveTextContent('검색 중입니다.');
    expect(screen.queryByText(EMPTY_MESSAGE)).not.toBeInTheDocument();
    expect(getResultRegion()).not.toHaveTextContent('도서 검색 결과');

    await settleAll();

    await waitFor(() => expect(getCountText('1,234')).toHaveFocus());
  });

  it('기다리는 동안 포커스를 다른 곳으로 옮겼으면 다시 가져오지 않습니다', async () => {
    const { respond, settleAll } = createPendingResponse();
    stubKakaoAdapter(respond(respondWithBooks()));
    renderRoutes({ initialEntries: ['/search'] });
    const user = await search('하루키');

    await user.click(getInput());
    await settleAll();

    expect(await screen.findAllByRole('listitem')).toHaveLength(10);
    expect(getInput()).toHaveFocus();
  });

  it('기다리는 동안 두 번 전 주소로 돌아가면 응답이 늦게 도착해도 건수 문구로 포커스를 옮기지 않습니다', async () => {
    const adapter = stubKakaoAdapter(respondWithBooks());
    const router = renderRoutes({ initialEntries: ['/search?query=처음'] });
    await screen.findAllByRole('listitem');
    await search('첫째');
    await waitFor(() => expect(getCountText('1,234')).toHaveFocus());
    const { respond, settleAll } = createPendingResponse();
    adapter.mockImplementation(respond(respondWithBooks([], 0)));
    await search('둘째');
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(adapter).toHaveBeenCalledTimes(3);

    await act(() => router.navigate(-2));

    expect(getInput()).toHaveValue('처음');
    expect(getCountText('1,234')).toBeInTheDocument();
    expect(getResultRegion()).toHaveFocus();

    await settleAll();

    expect(getCountText('1,234')).toBeInTheDocument();
    expect(getResultRegion()).toHaveFocus();
  });

  it('기다리는 동안 뒤로 갔다가 앞으로 돌아오면 응답이 도착해도 건수 문구로 포커스를 옮기지 않습니다', async () => {
    const adapter = stubKakaoAdapter(respondWithBooks());
    const router = renderRoutes({ initialEntries: ['/search?query=첫째'] });
    await screen.findAllByRole('listitem');
    const { respond, settleAll } = createPendingResponse();
    adapter.mockImplementation(respond(respondWithBooks(createBooks(1), 1)));
    await search('둘째');
    expect(screen.getByRole('status')).toBeInTheDocument();

    await act(() => router.navigate(-1));

    expect(getInput()).toHaveValue('첫째');
    expect(getCountText('1,234')).toBeInTheDocument();
    expect(getResultRegion()).toHaveFocus();

    await act(() => router.navigate(1));

    expect(getInput()).toHaveValue('둘째');
    expect(screen.getByRole('status')).toBeInTheDocument();

    await settleAll();

    expect(getCountText('1')).toBeInTheDocument();
    expect(getResultRegion()).toHaveFocus();
  });

  it('401이면 재시도 없이 안내 문구에 포커스를 두고 서버 문구를 보여 주지 않습니다', async () => {
    const adapter = stubKakaoAdapter(
      rejectWithStatus(HttpStatusCode.Unauthorized),
    );
    renderRoutes({ initialEntries: ['/search'] });

    await search('하루키');

    const message = await screen.findByText(ERROR_MESSAGE);
    await waitFor(() => expect(message).toHaveFocus());
    expect(screen.queryByText('server message')).not.toBeInTheDocument();
    expect(getResultRegion()).not.toHaveTextContent('도서 검색 결과');
    expect(adapter).toHaveBeenCalledTimes(1);
  });

  it('네트워크 오류는 3번 요청한 뒤 안내하고 "다시 시도"가 성공하면 건수 문구로 옮깁니다', async () => {
    const adapter = stubKakaoAdapter(rejectWithNetworkError);
    renderRoutes({ initialEntries: ['/search?query=a'] });
    await screen.findByText(ERROR_MESSAGE);
    expect(adapter).toHaveBeenCalledTimes(3);
    expect(document.body).toHaveFocus();

    const { respond, settleAll } = createPendingResponse();
    adapter.mockImplementation(respond(respondWithBooks()));
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: '다시 시도' }));

    await waitFor(() => expect(screen.getByRole('status')).toBeInTheDocument());
    expect(getResultRegion()).toHaveFocus();

    await settleAll();

    await waitFor(() => expect(getCountText('1,234')).toHaveFocus());
  });

  it('"다시 시도"가 바로 다시 실패해도 안내 문구로 포커스를 옮깁니다', async () => {
    const adapter = stubKakaoAdapter(
      rejectWithStatus(HttpStatusCode.Unauthorized),
    );
    renderRoutes({ initialEntries: ['/search?query=a'] });
    await screen.findByText(ERROR_MESSAGE);
    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: '다시 시도' }));

    await waitFor(() => expect(screen.getByText(ERROR_MESSAGE)).toHaveFocus());
    expect(adapter).toHaveBeenCalledTimes(2);
  });

  it('실패한 검색어로 다시 Enter를 누르면 다시 요청합니다', async () => {
    const adapter = stubKakaoAdapter(
      rejectWithStatus(HttpStatusCode.Unauthorized),
    );
    renderRoutes({ initialEntries: ['/search?query=a'] });
    await screen.findByText(ERROR_MESSAGE);
    adapter.mockImplementation(respondWithBooks());

    await search('a');

    await waitFor(() => expect(getCountText('1,234')).toHaveFocus());
    expect(adapter).toHaveBeenCalledTimes(2);
  });

  it.each([
    '/search?query=a&target=isbn',
    '/search?query=%20a%20',
    '/search?query=a&utm_source=x',
  ])(
    '실패한 주소가 %s여도 같은 검색어로 Enter를 누르면 한 번만 다시 요청합니다',
    async (path) => {
      const adapter = stubKakaoAdapter(
        rejectWithStatus(HttpStatusCode.Unauthorized),
      );
      const router = renderRoutes({ initialEntries: [path] });
      await screen.findByText(ERROR_MESSAGE);
      adapter.mockImplementation(respondWithBooks());

      await search('a');

      await waitFor(() => expect(getCountText('1,234')).toHaveFocus());
      expect(adapter).toHaveBeenCalledTimes(2);
      expect(getSearch(router).toString()).toBe('query=a');
    },
  );

  it('오프라인이어도 로딩에 머물지 않고 안내하며, 온라인에서 "다시 시도"하면 결과를 보여 줍니다', async () => {
    const adapter = stubKakaoAdapter(rejectWithNetworkError);
    renderRoutes({ initialEntries: ['/search'] });
    act(() => {
      window.dispatchEvent(new Event('offline'));
    });

    const user = await search('하루키');

    expect(await screen.findByText(ERROR_MESSAGE)).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    adapter.mockImplementation(respondWithBooks());
    act(() => {
      window.dispatchEvent(new Event('online'));
    });
    await user.click(screen.getByRole('button', { name: '다시 시도' }));

    expect(await screen.findAllByRole('listitem')).toHaveLength(10);
  });

  it('실패한 검색어를 다른 검색 뒤에 다시 검색하면 새로 요청합니다', async () => {
    const adapter = stubKakaoAdapter(
      rejectWithStatus(HttpStatusCode.Unauthorized),
    );
    renderRoutes({ initialEntries: ['/search'] });
    await search('첫째');
    await screen.findByText(ERROR_MESSAGE);
    adapter.mockImplementation(respondWithBooks());
    await search('둘째');
    await screen.findAllByRole('listitem');

    await search('첫째');

    await waitFor(() => expect(adapter).toHaveBeenCalledTimes(3));
    await waitFor(() => expect(getCountText('1,234')).toHaveFocus());
  });

  it('"도서 검색" 메뉴를 누르면 초기 화면으로 갑니다', async () => {
    stubKakaoAdapter(respondWithBooks());
    const router = renderRoutes({ initialEntries: ['/search?query=a'] });
    await screen.findAllByRole('listitem');
    const user = userEvent.setup();

    await user.click(screen.getByRole('link', { name: '도서 검색' }));

    expect(getSearch(router).toString()).toBe('');
    expect(getInput()).toHaveValue('');
    expect(getCountText('0')).toBeInTheDocument();
  });

  it.each(['title', 'person', 'publisher'])(
    'target=%s면 그 조건으로 요청하고 검색창을 비우며, 전체 검색은 조건을 지웁니다',
    async (target) => {
      const adapter = stubKakaoAdapter(respondWithBooks());
      const router = renderRoutes({
        initialEntries: [`/search?query=a&target=${target}`],
      });
      await screen.findAllByRole('listitem');
      expect(getInput()).toHaveValue('');

      await search('a');
      await waitFor(() => expect(adapter).toHaveBeenCalledTimes(2));

      const targets = getRequestedUrls(adapter).map((url) =>
        url.searchParams.get('target'),
      );
      expect(targets).toEqual([target, null]);
      expect(getSearch(router).has('target')).toBe(false);
    },
  );

  it('알 수 없는 target은 없는 것으로 봅니다', async () => {
    const adapter = stubKakaoAdapter(respondWithBooks());
    renderRoutes({ initialEntries: ['/search?query=하루키&target=isbn'] });
    await screen.findAllByRole('listitem');

    const [url] = getRequestedUrls(adapter);
    expect(url.searchParams.has('target')).toBe(false);
    expect(getInput()).toHaveValue('하루키');
  });

  it.each(['/search?target=title', '/search?query=%20'])(
    '%s는 요청 없는 초기 화면입니다',
    (path) => {
      const adapter = stubKakaoAdapter(respondWithBooks());
      renderRoutes({ initialEntries: [path] });

      expect(screen.getByText(EMPTY_MESSAGE)).toBeInTheDocument();
      expect(adapter).not.toHaveBeenCalled();
    },
  );
});

describe('접힌 줄', () => {
  const renderBook = async (overrides: Parameters<typeof createBook>[0]) => {
    stubKakaoAdapter(respondWithBooks([createBook(overrides)], 1));
    renderRoutes({ initialEntries: ['/search?query=a'] });

    return within(await screen.findByRole('listitem'));
  };

  it('표지, 제목, 쉼표로 이은 저자, 할인가, 두 버튼을 보여 줍니다', async () => {
    const item = await renderBook({ authors: ['김', '이'] });

    const cover = item.getByRole('img', { name: '노르웨이의 숲' });
    expect(cover).toHaveAttribute('loading', 'lazy');
    expect(cover).toHaveAttribute('width', '48');
    expect(cover).toHaveAttribute('height', '68');
    expect(item.getByText('노르웨이의 숲')).toBeVisible();
    expect(item.getByText('김, 이')).toBeInTheDocument();
    expect(item.getByText('13,500원')).toBeInTheDocument();
    expect(item.queryByText('15,000원')).not.toBeInTheDocument();
    expect(item.getByRole('button', { name: '구매하기' })).toBeInTheDocument();
    expect(item.getByRole('button', { name: '상세보기' })).toBeInTheDocument();
  });

  it('제목과 저자에 마우스를 올리면 볼 수 있게 전체 글자를 title로 둡니다', async () => {
    const title = '아주 긴 제목 '.repeat(20).trim();
    const item = await renderBook({
      title,
      authors: ['무라카미 하루키', '가브리엘 가르시아 마르케스', '김난주'],
    });

    expect(item.getByText(title)).toHaveAttribute('title', title);
    expect(
      item.getByText('무라카미 하루키, 가브리엘 가르시아 마르케스, 김난주'),
    ).toHaveAttribute(
      'title',
      '무라카미 하루키, 가브리엘 가르시아 마르케스, 김난주',
    );
  });

  it('할인가가 없으면 원가를, 저자와 표지가 없으면 그 내용을 빼고 보여 줍니다', async () => {
    const item = await renderBook({
      authors: [],
      thumbnail: '',
      sale_price: -1,
    });

    expect(item.getByText('15,000원')).toBeInTheDocument();
    expect(item.queryByText('무라카미 하루키')).not.toBeInTheDocument();
    expect(
      item.queryByRole('img', { name: '노르웨이의 숲' }),
    ).not.toBeInTheDocument();
  });

  it('isbn이 같고 출간일이 다른 여러 호가 와도 key 경고 없이 모두 보여 줍니다', async () => {
    const consoleError = vi.spyOn(console, 'error');
    stubKakaoAdapter(
      respondWithBooks(
        [
          createBook({ datetime: '2021-01-01' }),
          createBook({ datetime: '2021-02-01' }),
        ],
        2,
      ),
    );
    renderRoutes({ initialEntries: ['/search?query=a'] });

    expect(await screen.findAllByRole('listitem')).toHaveLength(2);
    expect(consoleError).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });
});
