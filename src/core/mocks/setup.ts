import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

vi.stubEnv('VITE_KAKAO_REST_API_KEY', 'test-rest-api-key');

afterEach(() => {
  cleanup();
});
