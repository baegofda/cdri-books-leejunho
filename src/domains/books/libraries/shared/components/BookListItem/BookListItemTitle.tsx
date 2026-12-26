import clsx from 'clsx';

import type { BookListItemTitleProps } from '@/domains/books/libraries/shared/components/BookListItem/types';

const BookListItemTitle = ({
  title,
  authors,
  titleId,
  isExpanded,
}: BookListItemTitleProps) => {
  const authorNames = authors.join(', ');

  return (
    <div
      className={clsx(
        'flex min-w-0 items-center gap-4',
        isExpanded ? 'max-w-128' : 'mr-auto max-w-102',
      )}
    >
      <strong
        className='truncate text-title-3 leading-6.5 text-text-primary'
        id={titleId}
        title={title}
      >
        {title}
      </strong>
      {authors.length > 0 && (
        <p
          className={clsx(
            'max-w-max shrink-0 grow basis-30 truncate text-body-2 leading-5.5',
            isExpanded ? 'text-text-subtitle' : 'text-text-secondary',
          )}
          title={authorNames}
        >
          {authorNames}
        </p>
      )}
    </div>
  );
};

export default BookListItemTitle;
