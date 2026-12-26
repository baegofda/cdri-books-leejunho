import type { StorageKeyParams, StorageSetParams } from '@/core/types/storage';

export const storage = {
  getText: ({ key }: StorageKeyParams) => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  get: ({ key }: StorageKeyParams): unknown => {
    try {
      return JSON.parse(storage.getText({ key }) ?? 'null');
    } catch {
      return null;
    }
  },
  set: ({ key, value }: StorageSetParams) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      return;
    }
  },
  has: ({ key }: StorageKeyParams) => storage.getText({ key }) !== null,
  remove: ({ key }: StorageKeyParams) => {
    try {
      localStorage.removeItem(key);
    } catch {
      return;
    }
  },
};
