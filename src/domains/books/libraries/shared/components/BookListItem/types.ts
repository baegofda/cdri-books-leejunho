import type { PropsWithChildren } from 'react';

import type { Book } from '@/domains/books/api/types';

export interface BookListItemProps {
  book: Book;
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
