import { useRef } from 'react';

import useSearchFocusEffect from '@/domains/books/libraries/search/hooks/effects/useSearchFocusEffect';
import type {
  PendingSearchFocus,
  SearchFocusParams,
  SearchFocusRequest,
} from '@/domains/books/libraries/search/types/searchFocus';

const useSearchFocus = ({
  locationKey,
  status,
  errorCount,
}: SearchFocusParams) => {
  const resultRef = useRef<HTMLElement>(null);
  const countRef = useRef<HTMLParagraphElement>(null);
  const messageRef = useRef<HTMLParagraphElement>(null);
  const pendingRef = useRef<PendingSearchFocus>(null);

  useSearchFocusEffect({
    resultRef,
    countRef,
    messageRef,
    pendingRef,
    locationKey,
    status,
    errorCount,
  });

  const onSearchFocusRequest = ({ isNavigating }: SearchFocusRequest) => {
    resultRef.current?.focus({ preventScroll: true });
    pendingRef.current = isNavigating
      ? { previousKey: locationKey }
      : { key: locationKey };
  };

  return { resultRef, countRef, messageRef, onSearchFocusRequest };
};

export default useSearchFocus;
