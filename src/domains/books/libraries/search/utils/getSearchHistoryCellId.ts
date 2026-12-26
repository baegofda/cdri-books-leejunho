import type { SearchHistoryCellIdParams } from '@/domains/books/libraries/search/types/searchHistory';

export const getSearchHistoryCellId = ({
  listId,
  index,
}: SearchHistoryCellIdParams) => `${listId}-${index}`;
