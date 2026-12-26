import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

import {
  IntersectionObserverMock,
  resetIntersectionObserver,
} from '@/core/mocks/intersectionObserver';

vi.stubGlobal('IntersectionObserver', IntersectionObserverMock);
vi.stubEnv('VITE_KAKAO_REST_API_KEY', 'test-rest-api-key');

afterEach(() => {
  cleanup();
  localStorage.clear();
  resetIntersectionObserver();
});
