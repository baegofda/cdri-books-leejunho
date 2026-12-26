import { act, waitFor } from '@testing-library/react';
import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios';

export const createPendingResponse = () => {
  const settlers: (() => void)[] = [];
  const respond =
    (settle: (config: InternalAxiosRequestConfig) => Promise<AxiosResponse>) =>
    (config: InternalAxiosRequestConfig) =>
      new Promise<AxiosResponse>((resolve, reject) => {
        settlers.push(() => {
          settle(config).then(resolve, reject);
        });
      });
  const settleAll = async () => {
    await waitFor(() => {
      if (settlers.length === 0) {
        throw new Error('대기 중인 요청이 없습니다.');
      }
    });
    await act(async () => {
      settlers.splice(0).forEach((settle) => settle());
      await new Promise((resolve) => setTimeout(resolve, 10));
    });
  };

  return { respond, settleAll };
};
