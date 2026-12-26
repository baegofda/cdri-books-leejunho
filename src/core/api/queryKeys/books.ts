import type { BookSearchCondition } from '@/domains/books/api/types';

const SEARCH = ({ query, target }: BookSearchCondition) => [
  'books',
  'search',
  { query, target },
];

export const BOOKS_QUERY_KEYS = {
  SEARCH,
};
