import { useState } from 'react';

import useInfiniteScrollEffect from '@/domains/books/libraries/shared/hooks/effects/useInfiniteScrollEffect';
import type { InfiniteScrollParams } from '@/domains/books/libraries/shared/types/infiniteScroll';

const useInfiniteScroll = ({
  itemCount,
  canLoadMore,
  onLoadMore,
}: InfiniteScrollParams) => {
  const [endElement, setEndElement] = useState<HTMLElement | null>(null);

  useInfiniteScrollEffect({ endElement, itemCount, canLoadMore, onLoadMore });

  return { endRef: setEndElement };
};

export default useInfiniteScroll;
