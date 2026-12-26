import { BOOK_FIELD_CHECKERS } from '@/domains/books/libraries/shared/constants/bookFieldCheckers';
import type { BookShapeParams } from '@/domains/books/libraries/shared/types/favorites';

export const hasBookShape = ({ value }: BookShapeParams) => {
  if (typeof value !== 'object' || value === null) return false;

  return Object.entries(BOOK_FIELD_CHECKERS).every(([field, isValidField]) =>
    isValidField(Reflect.get(value, field)),
  );
};
