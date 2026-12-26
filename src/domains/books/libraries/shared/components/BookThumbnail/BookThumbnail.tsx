import { useState } from 'react';

import type { BookThumbnailProps } from '@/domains/books/libraries/shared/components/BookThumbnail/types';

const BookThumbnail = ({ title, thumbnail }: BookThumbnailProps) => {
  const [failedThumbnail, setFailedThumbnail] = useState('');

  const onImageError = () => setFailedThumbnail(thumbnail);

  if (thumbnail === '' || thumbnail === failedThumbnail) {
    return <div className='h-17 w-12 shrink-0 bg-palette-light-gray' />;
  }

  return (
    <img
      alt={title}
      className='h-17 w-12 shrink-0 bg-palette-light-gray object-cover'
      height={68}
      loading='lazy'
      src={thumbnail}
      width={48}
      onError={onImageError}
    />
  );
};

export default BookThumbnail;
