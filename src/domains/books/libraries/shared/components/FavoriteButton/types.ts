import type { MouseEvent } from 'react';

import type { Book } from '@/domains/books/api/types';
import type { FAVORITE_BUTTON_SIZES } from '@/domains/books/libraries/shared/components/FavoriteButton/constants';
import type { DisplayBook } from '@/domains/books/libraries/shared/types/displayBook';

export type FavoriteButtonSize =
  (typeof FAVORITE_BUTTON_SIZES)[keyof typeof FAVORITE_BUTTON_SIZES];

export interface FavoriteButtonProps extends Pick<Book, 'title'> {
  size: FavoriteButtonSize;
  isFavorite: boolean;
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
}

export interface FavoriteButtonRenderParams extends Pick<
  FavoriteButtonProps,
  'size'
> {
  book: DisplayBook;
}
