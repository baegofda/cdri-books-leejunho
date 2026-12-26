import type { RefObject } from 'react';

import type { SearchStatus } from '@/domains/books/libraries/search/types/searchStatus';

export interface SearchFocusParams {
  locationKey: string;
  status: SearchStatus;
  errorCount: number;
}

export interface PendingSearchFocus {
  previousKey?: string;
  key?: string;
}

export interface SearchFocusRequest {
  isNavigating: boolean;
}

export interface SearchFocusEffectParams extends SearchFocusParams {
  resultRef: RefObject<HTMLElement | null>;
  countRef: RefObject<HTMLParagraphElement | null>;
  messageRef: RefObject<HTMLParagraphElement | null>;
  pendingRef: RefObject<PendingSearchFocus | null>;
}
