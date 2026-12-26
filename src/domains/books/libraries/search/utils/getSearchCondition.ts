import type { BookSearchCondition } from '@/domains/books/api/types';
import { SEARCH_PARAMS } from '@/domains/books/libraries/search/constants/searchParams';
import type { SearchConditionSource } from '@/domains/books/libraries/search/types/searchCondition';
import { getSearchTarget } from '@/domains/books/libraries/search/utils/getSearchTarget';

export const getSearchCondition = ({
  searchParams,
}: SearchConditionSource): BookSearchCondition => {
  const query = searchParams.get(SEARCH_PARAMS.QUERY)?.trim() ?? '';
  const target = getSearchTarget({
    value: searchParams.get(SEARCH_PARAMS.TARGET),
  });

  return { query, target };
};
