import type { SEARCH_STATUS } from '@/domains/books/libraries/search/constants/searchStatus';

export type SearchStatus = (typeof SEARCH_STATUS)[keyof typeof SEARCH_STATUS];

export interface SearchStatusSource {
  query: string;
  bookCount?: number;
  isError: boolean;
}
