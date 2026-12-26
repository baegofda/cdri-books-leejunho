import type { BookSearchCondition } from '@/domains/books/api/types';

export interface SearchBoxProps {
  condition: BookSearchCondition;
  searchHistories: string[];
  onDetailSearchSubmit: (condition: BookSearchCondition) => void;
  onSearchHistoryDelete: (query: string) => void;
  onSearchSubmit: (query: string) => void;
}
