import type {
  StorageStoreParams,
  StorageStoreSaveParams,
} from '@/core/types/storage';
import { storage } from '@/core/utils/localStorage';

export const createStorageStore = <Value>({
  key,
  emptyValue,
  isValid,
}: StorageStoreParams<Value>) => {
  const listeners = new Set<() => void>();
  let currentValue = emptyValue;
  let lastStoredText: string | null | undefined;

  const notifyListeners = () => {
    listeners.forEach((listener) => listener());
  };

  const handleStorageChange = (event: StorageEvent) => {
    if (event.key !== null && event.key !== key) return;

    lastStoredText = undefined;
    notifyListeners();
  };

  const subscribe = (listener: () => void) => {
    if (listeners.size === 0) {
      window.addEventListener('storage', handleStorageChange);
    }

    listeners.add(listener);

    return () => {
      listeners.delete(listener);

      if (listeners.size === 0) {
        window.removeEventListener('storage', handleStorageChange);
      }
    };
  };

  const getSnapshot = () => {
    const storedText = storage.getText({ key });

    if (storedText !== lastStoredText) {
      const storedValue = storage.get({ key });
      lastStoredText = storedText;
      currentValue = isValid(storedValue) ? storedValue : emptyValue;
    }

    return currentValue;
  };

  const save = ({ value }: StorageStoreSaveParams<Value>) => {
    currentValue = value;
    storage.set({ key, value });
    lastStoredText = storage.getText({ key });
    notifyListeners();
  };

  return { subscribe, getSnapshot, save };
};
