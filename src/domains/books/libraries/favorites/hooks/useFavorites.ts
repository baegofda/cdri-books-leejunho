import { useSyncExternalStore } from 'react';

import { favoritesStore } from '@/domains/books/libraries/shared/utils/favoritesStore';

const useFavorites = () => {
  const { subscribe, getSnapshot } = favoritesStore;

  return useSyncExternalStore(subscribe, getSnapshot);
};

export default useFavorites;
