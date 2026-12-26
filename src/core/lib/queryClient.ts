import { QueryClient } from '@tanstack/react-query';
import { HttpStatusCode, isAxiosError, isCancel } from 'axios';

import { MAX_RETRY_COUNT, QUERY_STALE_TIME_MS } from '@/core/constants/query';

const shouldRetryRequest = (failureCount: number, error: Error) => {
  if (
    isCancel(error) ||
    !isAxiosError(error) ||
    failureCount >= MAX_RETRY_COUNT
  ) {
    return false;
  }

  const status = error.response?.status;

  return status === undefined || status >= HttpStatusCode.InternalServerError;
};

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: QUERY_STALE_TIME_MS,
      retry: shouldRetryRequest,
      networkMode: 'always',
      refetchOnWindowFocus: false,
    },
  },
});
