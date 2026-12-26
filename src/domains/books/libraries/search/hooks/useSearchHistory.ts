import { useSyncExternalStore } from 'react';

import { MAX_SEARCH_HISTORY_COUNT } from '@/domains/books/libraries/search/constants/searchHistory';
import type { SearchHistoryParams } from '@/domains/books/libraries/search/types/searchHistory';
import { searchHistoryStore } from '@/domains/books/libraries/search/utils/searchHistoryStore';

const useSearchHistory = () => {
  const { subscribe, getSnapshot, save } = searchHistoryStore;
  const searchHistories = useSyncExternalStore(subscribe, getSnapshot);

  const getOtherHistories = ({ query }: SearchHistoryParams) =>
    getSnapshot().filter((searchHistory) => searchHistory !== query);

  const addSearchHistory = ({ query }: SearchHistoryParams) => {
    const nextHistories = [query, ...getOtherHistories({ query })];
    save({ value: nextHistories.slice(0, MAX_SEARCH_HISTORY_COUNT) });
  };

  const deleteSearchHistory = ({ query }: SearchHistoryParams) => {
    save({ value: getOtherHistories({ query }) });
  };

  return { searchHistories, addSearchHistory, deleteSearchHistory };
};

export default useSearchHistory;
