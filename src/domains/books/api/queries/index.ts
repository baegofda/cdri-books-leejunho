import {
  type InfiniteData,
  type QueryKey,
  useInfiniteQuery,
} from '@tanstack/react-query';
import type { AxiosError } from 'axios';

import { QUERY_KEYS } from '@/core/api/queryKeys';
import { SEARCH_PAGE } from '@/domains/books/api/constants';
import { getBooks } from '@/domains/books/api/requests';
import type {
  BookSearchCondition,
  BookSearchResponse,
} from '@/domains/books/api/types';

export const useBookSearchQuery = ({ query, target }: BookSearchCondition) => {
  const trimmedQuery = query.trim();

  return useInfiniteQuery<
    BookSearchResponse,
    AxiosError,
    InfiniteData<BookSearchResponse, number>,
    QueryKey,
    number
  >({
    queryKey: QUERY_KEYS.BOOKS.SEARCH({ query: trimmedQuery, target }),
    queryFn: ({ pageParam, signal }) =>
      getBooks({ query: trimmedQuery, target, page: pageParam, signal }),
    initialPageParam: SEARCH_PAGE.FIRST,
    getNextPageParam: ({ meta }, _pages, lastPageParam) => {
      if (meta.is_end || lastPageParam >= SEARCH_PAGE.MAX) return undefined;

      return lastPageParam + 1;
    },
    enabled: trimmedQuery !== '',
  });
};
