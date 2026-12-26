import type { FavoriteKeysParams } from '@/domains/books/libraries/search/types/favorite';
import type { DisplayBook } from '@/domains/books/libraries/shared/types/displayBook';
import { getBookKey } from '@/domains/books/libraries/shared/utils/getBookKey';

const favoriteKeysCache = new WeakMap<DisplayBook[], Set<string>>();

export const getFavoriteKeys = ({ favorites }: FavoriteKeysParams) => {
  const cachedKeys = favoriteKeysCache.get(favorites);

  if (cachedKeys) return cachedKeys;

  const favoriteKeys = new Set(favorites.map(getBookKey));
  favoriteKeysCache.set(favorites, favoriteKeys);

  return favoriteKeys;
};
