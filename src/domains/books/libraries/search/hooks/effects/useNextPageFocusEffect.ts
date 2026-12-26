import { useEffect } from 'react';

import { FOCUSABLE_SELECTOR } from '@/domains/books/libraries/search/constants/focusableSelector';
import type { NextPageFocusEffectParams } from '@/domains/books/libraries/search/types/nextPageFocus';

const useNextPageFocusEffect = ({
  listRef,
  retryButtonRef,
  pendingRef,
  locationKey,
  bookCount,
  errorCount,
}: NextPageFocusEffectParams) => {
  useEffect(() => {
    const pending = pendingRef.current;

    if (!pending) return;

    const hasLeft = pending.locationKey !== locationKey;
    const hasNewBook = bookCount > pending.bookCount;
    const hasFailed = errorCount > pending.errorCount;

    if (!hasLeft && !hasNewBook && !hasFailed) return;

    pendingRef.current = null;
    const { activeElement, body } = document;
    const hasMovedFocus =
      activeElement !== body && activeElement !== retryButtonRef.current;

    if (hasLeft || hasMovedFocus) return;

    if (!hasNewBook) {
      retryButtonRef.current?.focus();

      return;
    }

    const items = listRef.current?.children;
    const newItem = items?.[pending.bookCount];
    newItem?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)?.focus();
  }, [listRef, retryButtonRef, pendingRef, locationKey, bookCount, errorCount]);
};

export default useNextPageFocusEffect;
