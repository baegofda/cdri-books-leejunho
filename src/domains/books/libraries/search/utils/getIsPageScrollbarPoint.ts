import type { PageScrollbarPointParams } from '@/domains/books/libraries/search/types/detailSearch';

export const getIsPageScrollbarPoint = ({
  clientX,
  clientY,
}: PageScrollbarPointParams) => {
  const { scrollWidth, scrollHeight, clientWidth, clientHeight } =
    document.documentElement;
  const isOnVerticalScrollbar =
    scrollHeight > clientHeight && clientX >= clientWidth;
  const isOnHorizontalScrollbar =
    scrollWidth > clientWidth && clientY >= clientHeight;

  return isOnVerticalScrollbar || isOnHorizontalScrollbar;
};
