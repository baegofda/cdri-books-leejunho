import type { Book } from '@/domains/books/api/types';

export interface BookThumbnailProps extends Pick<Book, 'title' | 'thumbnail'> {}
