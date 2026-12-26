import type { PropsWithChildren, ReactNode } from 'react';

import type { Book } from '@/domains/books/api/types';
import type { FavoriteButtonRenderParams } from '@/domains/books/libraries/shared/components/FavoriteButton';
import type { DisplayBook } from '@/domains/books/libraries/shared/types/displayBook';

export interface BookListItemProps {
  book: DisplayBook;
  renderFavoriteButton: (params: FavoriteButtonRenderParams) => ReactNode;
}

export interface BookListItemTitleProps extends Pick<
  Book,
  'title' | 'authors'
> {
  titleId: string;
  isExpanded: boolean;
}

export interface BookListItemDetailProps
  extends PropsWithChildren, Pick<Book, 'contents'> {}

export interface BookListItemDetailPriceProps {
  originalPrice: number;
  discountPrice?: number;
}

export interface PurchaseLinkProps extends Pick<Book, 'url'> {
  titleId: string;
  isFullWidth?: boolean;
}
