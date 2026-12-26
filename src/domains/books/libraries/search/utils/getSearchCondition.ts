import { SEARCH_TARGETS } from '@/domains/books/api/constants';
import type { BookSearchCondition } from '@/domains/books/api/types';
import { SEARCH_PARAMS } from '@/domains/books/libraries/search/constants/searchParams';
import type { SearchConditionSource } from '@/domains/books/libraries/search/types/searchCondition';

export const getSearchCondition = ({
  searchParams,
}: SearchConditionSource): BookSearchCondition => {
  const query = searchParams.get(SEARCH_PARAMS.QUERY)?.trim() ?? '';
  const target = Object.values(SEARCH_TARGETS).find(
    (value) => value === searchParams.get(SEARCH_PARAMS.TARGET),
  );

  return { query, target };
};
