import type { ComponentPropsWithRef, PropsWithChildren } from 'react';

import type { BookListItemProps } from '@/domains/books/libraries/shared/components/BookListItem';
import type { DisplayBook } from '@/domains/books/libraries/shared/types/displayBook';

export interface BookListProps
  extends PropsWithChildren, Pick<BookListItemProps, 'renderFavoriteButton'> {
  books: DisplayBook[];
  listRef?: ComponentPropsWithRef<'ul'>['ref'];
}
