import {
  AxiosError,
  type AxiosResponse,
  HttpStatusCode,
  type InternalAxiosRequestConfig,
} from 'axios';
import { vi } from 'vitest';

import { instance } from '@/core/api/config';
import type { Book, BookSearchResponse } from '@/domains/books/api/types';

export const createBook = (overrides: Partial<Book> = {}): Book => ({
  title: '노르웨이의 숲',
  contents: '',
  url: 'https://search.daum.net/search?q=book',
  isbn: '8937434482 9788937434488',
  datetime: '2017-08-07T00:00:00.000+09:00',
  authors: ['무라카미 하루키'],
  publisher: '민음사',
  translators: [],
  price: 15000,
  sale_price: 13500,
  thumbnail: 'https://search1.kakaocdn.net/thumb/book.jpg',
  status: '정상판매',
  ...overrides,
});

export const createSearchResponse = ({
  isEnd = false,
  documents = [] as Book[],
  totalCount = 1,
} = {}) => ({
  meta: { total_count: totalCount, pageable_count: totalCount, is_end: isEnd },
  documents,
});

const createResponse = <Data>({
  config,
  status,
  data,
}: Pick<AxiosResponse<Data>, 'config' | 'status' | 'data'>) => ({
  config,
  status,
  data,
  statusText: '',
  headers: {},
});

export const resolveWith =
  (data: BookSearchResponse) => async (config: InternalAxiosRequestConfig) =>
    createResponse({ config, status: HttpStatusCode.Ok, data });

export const rejectWithStatus =
  (status: number) => async (config: InternalAxiosRequestConfig) => {
    const response = createResponse({
      config,
      status,
      data: { message: 'server message' },
    });

    throw new AxiosError(
      `Request failed with status code ${status}`,
      AxiosError.ERR_BAD_RESPONSE,
      config,
      null,
      response,
    );
  };

export const rejectWithNetworkError = async (
  config: InternalAxiosRequestConfig,
) => {
  throw new AxiosError('Network Error', AxiosError.ERR_NETWORK, config);
};

export const stubKakaoAdapter = (
  respond: (config: InternalAxiosRequestConfig) => Promise<AxiosResponse>,
) => {
  const adapter = vi.fn(respond);
  const { defaults } = instance;
  defaults.adapter = adapter;

  return adapter;
};

export const getRequestedUrls = (
  adapter: ReturnType<typeof stubKakaoAdapter>,
) => {
  const { calls } = adapter.mock;

  return calls.map(([config]) => new URL(instance.getUri(config)));
};
