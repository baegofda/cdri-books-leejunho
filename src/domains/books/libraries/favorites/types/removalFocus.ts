import type { RefObject } from 'react';

import type { DisplayBook } from '@/domains/books/libraries/shared/types/displayBook';

export interface RemovalFocusParams {
  favorites: DisplayBook[];
}

export interface FavoriteRemoval extends Pick<DisplayBook, 'title'> {
  order: number;
}

export interface PendingRemovalFocus {
  rowIndex: number;
}

export interface RemovalFocusEffectParams extends RemovalFocusParams {
  listRef: RefObject<HTMLUListElement | null>;
  countRef: RefObject<HTMLParagraphElement | null>;
  pendingRef: RefObject<PendingRemovalFocus | null>;
}
