import { AxiosError, CanceledError } from 'axios';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { queryClient } from '@/core/lib/queryClient';

describe('queryClient의 재시도', () => {
  afterEach(() => {
    queryClient.clear();
  });

  it.each([
    ['취소한 요청은', new CanceledError<unknown>()],
    ['Axios 오류가 아닌 오류는', new Error('unexpected')],
  ])('%s 다시 시도하지 않습니다', async (_, error) => {
    const queryFn = vi.fn(() => Promise.reject(error));

    await expect(
      queryClient.fetchQuery({
        queryKey: ['retry'],
        queryFn,
        retryDelay: 0,
      }),
    ).rejects.toBe(error);

    expect(queryFn).toHaveBeenCalledTimes(1);
  });

  it('응답이 없는 AxiosError는 2번 다시 시도합니다', async () => {
    const error = new AxiosError('Network Error', AxiosError.ERR_NETWORK);
    const queryFn = vi.fn(() => Promise.reject(error));

    await expect(
      queryClient.fetchQuery({
        queryKey: ['retry'],
        queryFn,
        retryDelay: 0,
      }),
    ).rejects.toBe(error);

    expect(queryFn).toHaveBeenCalledTimes(3);
  });
});
