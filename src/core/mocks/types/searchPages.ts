import type { stubKakaoAdapter } from '@/core/mocks/kakaoAdapter';

export interface LastPageParams {
  lastPage: number;
}

export interface RequestedPagesParams {
  adapter: ReturnType<typeof stubKakaoAdapter>;
}
