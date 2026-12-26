import type { Book } from '@/domains/books/api/types';

export interface DisplayBook extends Pick<
  Book,
  | 'title'
  | 'contents'
  | 'url'
  | 'isbn'
  | 'datetime'
  | 'authors'
  | 'price'
  | 'sale_price'
  | 'thumbnail'
> {}
