import { SEARCH_STATUS } from '@/domains/books/libraries/search/constants/searchStatus';
import type { SearchStatusSource } from '@/domains/books/libraries/search/types/searchStatus';

export const getSearchStatus = ({
  query,
  bookCount,
  isError,
}: SearchStatusSource) => {
  if (query === '') return SEARCH_STATUS.IDLE;

  if (bookCount === 0) return SEARCH_STATUS.EMPTY;

  if (bookCount !== undefined) return SEARCH_STATUS.SUCCESS;

  if (isError) return SEARCH_STATUS.FAIL;

  return SEARCH_STATUS.LOADING;
};
