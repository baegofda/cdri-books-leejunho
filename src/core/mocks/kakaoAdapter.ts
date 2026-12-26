import {
  AxiosError,
  type AxiosResponse,
  HttpStatusCode,
  type InternalAxiosRequestConfig,
} from 'axios';
import { vi } from 'vitest';

import { instance } from '@/core/api/config';
import type { BookSearchResponse } from '@/domains/books/api/types';

export const createSearchResponse = ({ isEnd = false } = {}) => ({
  meta: { total_count: 1, pageable_count: 1, is_end: isEnd },
  documents: [],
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
