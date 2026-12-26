import { act } from '@testing-library/react';

export const waitForIdle = () =>
  act(() => new Promise<void>((resolve) => setTimeout(resolve, 30)));
