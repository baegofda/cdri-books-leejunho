import clsx from 'clsx';
import { useState } from 'react';

import {
  BOOK_THUMBNAIL_IMAGE_SIZES,
  BOOK_THUMBNAIL_SIZE_STYLES,
} from '@/domains/books/libraries/shared/components/BookThumbnail/constants';
import type { BookThumbnailProps } from '@/domains/books/libraries/shared/components/BookThumbnail/types';

const BookThumbnail = ({ title, thumbnail, size }: BookThumbnailProps) => {
  const [failedThumbnail, setFailedThumbnail] = useState('');
  const { width, height } = BOOK_THUMBNAIL_IMAGE_SIZES[size];
  const className = clsx(
    'shrink-0 bg-palette-light-gray',
    BOOK_THUMBNAIL_SIZE_STYLES[size],
  );

  const onImageError = () => setFailedThumbnail(thumbnail);

  if (thumbnail === '' || thumbnail === failedThumbnail) {
    return <div className={className} />;
  }

  return (
    <img
      alt={title}
      className={clsx(className, 'object-cover')}
      height={height}
      loading='lazy'
      src={thumbnail}
      width={width}
      onError={onImageError}
    />
  );
};

export default BookThumbnail;
