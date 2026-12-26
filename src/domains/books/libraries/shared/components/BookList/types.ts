import type { ComponentPropsWithRef, PropsWithChildren } from 'react';

import type { Book } from '@/domains/books/api/types';

export interface BookListProps extends PropsWithChildren {
  books: Book[];
  listRef?: ComponentPropsWithRef<'ul'>['ref'];
}
