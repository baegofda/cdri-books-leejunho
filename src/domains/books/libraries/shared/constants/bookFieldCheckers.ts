import type { DisplayBook } from '@/domains/books/libraries/shared/types/displayBook';

const isText = (value: unknown) => typeof value === 'string';

const isNumber = (value: unknown) => typeof value === 'number';

const isTextList = (value: unknown) =>
  Array.isArray(value) && value.every(isText);

export const BOOK_FIELD_CHECKERS: Record<
  keyof DisplayBook,
  (value: unknown) => boolean
> = {
  title: isText,
  contents: isText,
  url: isText,
  isbn: isText,
  datetime: isText,
  authors: isTextList,
  price: isNumber,
  sale_price: isNumber,
  thumbnail: isText,
};
