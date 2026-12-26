import type { SEARCH_TARGETS } from '@/domains/books/api/constants';

export interface Book {
  title: string;
  contents: string;
  url: string;
  isbn: string;
  datetime: string;
  authors: string[];
  publisher: string;
  translators: string[];
  price: number;
  sale_price: number;
  thumbnail: string;
  status: string;
}

export interface BookSearchMeta {
  total_count: number;
  pageable_count: number;
  is_end: boolean;
}

export interface BookSearchResponse {
  meta: BookSearchMeta;
  documents: Book[];
}

export type SearchTarget = (typeof SEARCH_TARGETS)[keyof typeof SEARCH_TARGETS];

export interface BookSearchCondition {
  query: string;
  target?: SearchTarget;
}

export interface GetBooksParams extends BookSearchCondition {
  page: number;
  signal?: AbortSignal;
}
