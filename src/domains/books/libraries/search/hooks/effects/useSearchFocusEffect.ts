import { useEffect } from 'react';

import { SEARCH_STATUS } from '@/domains/books/libraries/search/constants/searchStatus';
import type { SearchFocusEffectParams } from '@/domains/books/libraries/search/types/searchFocus';

const useSearchFocusEffect = ({
  resultRef,
  countRef,
  messageRef,
  pendingRef,
  locationKey,
  status,
  errorCount,
}: SearchFocusEffectParams) => {
  useEffect(() => {
    const pending = pendingRef.current;

    if (!pending) return;

    if (!pending.key && pending.previousKey === locationKey) return;

    pending.key ??= locationKey;
    const hasLeft = pending.key !== locationKey;

    if (!hasLeft && status === SEARCH_STATUS.LOADING) return;

    pendingRef.current = null;

    if (hasLeft || document.activeElement !== resultRef.current) return;

    const nextRef = status === SEARCH_STATUS.FAIL ? messageRef : countRef;
    nextRef.current?.focus();
  }, [
    resultRef,
    countRef,
    messageRef,
    pendingRef,
    locationKey,
    status,
    errorCount,
  ]);
};

export default useSearchFocusEffect;
