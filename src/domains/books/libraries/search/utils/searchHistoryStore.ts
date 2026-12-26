import { STORAGE_KEYS } from '@/core/constants/storageKeys';
import { createStorageStore } from '@/core/utils/createStorageStore';

export const searchHistoryStore = createStorageStore<string[]>({
  key: STORAGE_KEYS.SEARCH_HISTORY,
  emptyValue: [],
  isValid: (value): value is string[] =>
    Array.isArray(value) && value.every((item) => typeof item === 'string'),
});
