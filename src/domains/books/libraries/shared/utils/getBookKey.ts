import type { Book } from '@/domains/books/api/types';

export const getBookKey = ({
  isbn,
  datetime,
}: Pick<Book, 'isbn' | 'datetime'>) => `${isbn}|${datetime}`;
