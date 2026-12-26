import type { Book } from '@/domains/books/api/types';

export interface StoredFavoritesParams {
  favorites: unknown;
}

export interface FavoriteButtonParams {
  title: string;
}

export interface NumberedBooksParams {
  count: number;
  overrides?: Partial<Book>;
}
