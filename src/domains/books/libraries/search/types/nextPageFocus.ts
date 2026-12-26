import type { RefObject } from 'react';

export interface NextPageFocusParams {
  locationKey: string;
  bookCount: number;
  errorCount: number;
}

export interface NextPageFocusEffectParams extends NextPageFocusParams {
  listRef: RefObject<HTMLUListElement | null>;
  retryButtonRef: RefObject<HTMLButtonElement | null>;
  pendingRef: RefObject<NextPageFocusParams | null>;
}
