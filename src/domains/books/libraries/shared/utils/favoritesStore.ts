import { STORAGE_KEYS } from '@/core/constants/storageKeys';
import { createStorageStore } from '@/core/utils/createStorageStore';
import type { DisplayBook } from '@/domains/books/libraries/shared/types/displayBook';
import { hasBookShape } from '@/domains/books/libraries/shared/utils/hasBookShape';

export const favoritesStore = createStorageStore<DisplayBook[]>({
  key: STORAGE_KEYS.FAVORITES,
  emptyValue: [],
  isValid: (value): value is DisplayBook[] =>
    Array.isArray(value) &&
    value.every((item) => hasBookShape({ value: item })),
});
