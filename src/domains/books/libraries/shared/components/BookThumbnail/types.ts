import type { Book } from '@/domains/books/api/types';
import type { BOOK_THUMBNAIL_SIZES } from '@/domains/books/libraries/shared/components/BookThumbnail/constants';

export type BookThumbnailSize =
  (typeof BOOK_THUMBNAIL_SIZES)[keyof typeof BOOK_THUMBNAIL_SIZES];

export interface BookThumbnailProps extends Pick<Book, 'title' | 'thumbnail'> {
  size: BookThumbnailSize;
}
