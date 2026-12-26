import { useSyncExternalStore } from 'react';

import { getFavoriteKeys } from '@/domains/books/libraries/search/utils/getFavoriteKeys';
import type { FavoriteParams } from '@/domains/books/libraries/shared/types/favorites';
import { favoritesStore } from '@/domains/books/libraries/shared/utils/favoritesStore';
import { getBookKey } from '@/domains/books/libraries/shared/utils/getBookKey';
import {
  addFavorite,
  deleteFavorite,
} from '@/domains/books/libraries/shared/utils/updateFavorites';

const useFavorite = ({ book }: FavoriteParams) => {
  const { subscribe, getSnapshot } = favoritesStore;
  const bookKey = getBookKey(book);

  const getIsFavorite = () =>
    getFavoriteKeys({ favorites: getSnapshot() }).has(bookKey);

  const isFavorite = useSyncExternalStore(subscribe, getIsFavorite);

  const toggleFavorite = () => {
    if (getIsFavorite()) {
      deleteFavorite({ book });

      return;
    }

    addFavorite({ book });
  };

  return { isFavorite, toggleFavorite };
};

export default useFavorite;
