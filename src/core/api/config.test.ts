import { AxiosError, CanceledError, HttpStatusCode, isCancel } from 'axios';
import { describe, expect, it } from 'vitest';

import { instance } from '@/core/api/config';
import {
  createSearchResponse,
  rejectWithNetworkError,
  rejectWithStatus,
  resolveWith,
  stubKakaoAdapter,
} from '@/core/mocks/kakaoAdapter';

const catchError = async (request: Promise<unknown>) =>
  request.then(
    () => undefined,
    (error: unknown) => error,
  );

describe('instance', () => {
  it.each([
    HttpStatusCode.Unauthorized,
    HttpStatusCode.TooManyRequests,
    HttpStatusCode.InternalServerError,
  ])('%i 응답은 상태 코드가 있는 AxiosError로 넘깁니다', async (status) => {
    stubKakaoAdapter(rejectWithStatus(status));

    const error = await catchError(instance.get('/'));

    expect(error).toBeInstanceOf(AxiosError);
    expect(error).toHaveProperty('response.status', status);
  });

  it('네트워크 오류는 response가 없는 AxiosError로 넘깁니다', async () => {
    stubKakaoAdapter(rejectWithNetworkError);

    const error = await catchError(instance.get('/'));

    expect(error).toBeInstanceOf(AxiosError);
    expect(error).not.toHaveProperty('response');
  });

  it('요청 제한 시간을 10초로 둡니다', async () => {
    const adapter = stubKakaoAdapter(resolveWith(createSearchResponse()));

    await instance.get('/');

    const [[config]] = adapter.mock.calls;

    expect(config.timeout).toBe(10_000);
  });

  it('취소한 요청은 취소 오류로 넘깁니다', async () => {
    stubKakaoAdapter(resolveWith(createSearchResponse()));
    const controller = new AbortController();
    controller.abort();

    const error = await catchError(
      instance.get('/', { signal: controller.signal }),
    );

    expect(isCancel(error)).toBe(true);
    expect(error).toBeInstanceOf(CanceledError);
  });
});
