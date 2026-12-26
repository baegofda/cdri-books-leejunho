import type { FavoriteParams } from '@/domains/books/libraries/shared/types/favorites';
import { favoritesStore } from '@/domains/books/libraries/shared/utils/favoritesStore';
import { getBookKey } from '@/domains/books/libraries/shared/utils/getBookKey';

const getOtherFavorites = ({ book }: FavoriteParams) => {
  const bookKey = getBookKey(book);

  return favoritesStore
    .getSnapshot()
    .filter((favorite) => getBookKey(favorite) !== bookKey);
};

export const addFavorite = ({ book }: FavoriteParams) => {
  favoritesStore.save({ value: [book, ...getOtherFavorites({ book })] });
};

export const deleteFavorite = ({ book }: FavoriteParams) => {
  favoritesStore.save({ value: getOtherFavorites({ book }) });
};
