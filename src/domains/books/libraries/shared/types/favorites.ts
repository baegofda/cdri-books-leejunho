import type { DisplayBook } from '@/domains/books/libraries/shared/types/displayBook';

export interface FavoriteParams {
  book: DisplayBook;
}

export interface BookShapeParams {
  value: unknown;
}
