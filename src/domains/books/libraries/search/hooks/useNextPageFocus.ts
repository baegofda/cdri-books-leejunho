import { useRef } from 'react';

import useNextPageFocusEffect from '@/domains/books/libraries/search/hooks/effects/useNextPageFocusEffect';
import type { NextPageFocusParams } from '@/domains/books/libraries/search/types/nextPageFocus';

const useNextPageFocus = ({
  locationKey,
  bookCount,
  errorCount,
}: NextPageFocusParams) => {
  const listRef = useRef<HTMLUListElement>(null);
  const retryButtonRef = useRef<HTMLButtonElement>(null);
  const pendingRef = useRef<NextPageFocusParams>(null);

  useNextPageFocusEffect({
    listRef,
    retryButtonRef,
    pendingRef,
    locationKey,
    bookCount,
    errorCount,
  });

  const onNextPageFocusRequest = () => {
    retryButtonRef.current?.focus({ preventScroll: true });
    pendingRef.current = { locationKey, bookCount, errorCount };
  };

  return { listRef, retryButtonRef, onNextPageFocusRequest };
};

export default useNextPageFocus;
