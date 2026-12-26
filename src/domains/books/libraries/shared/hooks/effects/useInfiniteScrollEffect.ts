import { useEffect, useEffectEvent } from 'react';

import { INFINITE_SCROLL_ROOT_MARGIN } from '@/domains/books/libraries/shared/constants/infiniteScroll';
import type { InfiniteScrollEffectParams } from '@/domains/books/libraries/shared/types/infiniteScroll';

const useInfiniteScrollEffect = ({
  endElement,
  itemCount,
  canLoadMore,
  onLoadMore,
}: InfiniteScrollEffectParams) => {
  const onEndIntersect = useEffectEvent(onLoadMore);

  useEffect(() => {
    if (!endElement || !canLoadMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some(({ isIntersecting }) => isIntersecting)) {
          onEndIntersect();
        }
      },
      { rootMargin: INFINITE_SCROLL_ROOT_MARGIN },
    );
    observer.observe(endElement);

    return () => observer.disconnect();
  }, [endElement, itemCount, canLoadMore]);
};

export default useInfiniteScrollEffect;
