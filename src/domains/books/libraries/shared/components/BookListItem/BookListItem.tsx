import clsx from 'clsx';
import { memo, useId, useState } from 'react';

import { Button } from '@/core/components/Button';
import { BUTTON_SIZES, BUTTON_VARIANTS } from '@/core/constants/button';
import BookListItemDetail from '@/domains/books/libraries/shared/components/BookListItem/BookListItemDetail';
import BookListItemDetailPrice from '@/domains/books/libraries/shared/components/BookListItem/BookListItemDetailPrice';
import BookListItemTitle from '@/domains/books/libraries/shared/components/BookListItem/BookListItemTitle';
import PurchaseLink from '@/domains/books/libraries/shared/components/BookListItem/PurchaseLink';
import type { BookListItemProps } from '@/domains/books/libraries/shared/components/BookListItem/types';
import {
  BOOK_THUMBNAIL_SIZES,
  BookThumbnail,
} from '@/domains/books/libraries/shared/components/BookThumbnail';
import { FAVORITE_BUTTON_SIZES } from '@/domains/books/libraries/shared/components/FavoriteButton';
import { getBookPrice } from '@/domains/books/libraries/shared/utils/getBookPrice';
import { getPriceText } from '@/domains/books/libraries/shared/utils/getPriceText';

const BookListItem = ({ book, renderFavoriteButton }: BookListItemProps) => {
  const titleId = useId();
  const [isExpanded, setIsExpanded] = useState(false);
  const { title, authors, contents, thumbnail, url } = book;
  const { originalPrice, discountPrice } = getBookPrice(book);
  const itemTitle = (
    <BookListItemTitle
      authors={authors}
      isExpanded={isExpanded}
      title={title}
      titleId={titleId}
    />
  );

  const onDetailToggle = () => setIsExpanded((prev) => !prev);

  return (
    <li
      className={clsx(
        'border-b border-[#d2d6da] pr-4',
        isExpanded
          ? 'grid grid-cols-[auto_1fr] pt-6 pb-9.75 pl-13.5'
          : 'flex items-center pt-4 pb-3.75 pl-12',
      )}
    >
      <div className={clsx('relative shrink-0', isExpanded ? 'mr-8' : 'mr-12')}>
        <BookThumbnail
          size={
            isExpanded ? BOOK_THUMBNAIL_SIZES.LARGE : BOOK_THUMBNAIL_SIZES.SMALL
          }
          thumbnail={thumbnail}
          title={title}
        />
        <div
          className={clsx(
            'absolute',
            isExpanded ? 'top-2 right-2' : 'top-0 right-0',
          )}
        >
          {renderFavoriteButton({
            book,
            size: isExpanded
              ? FAVORITE_BUTTON_SIZES.LARGE
              : FAVORITE_BUTTON_SIZES.SMALL,
          })}
        </div>
      </div>
      {isExpanded ? (
        <BookListItemDetail contents={contents}>{itemTitle}</BookListItemDetail>
      ) : (
        <>
          {itemTitle}
          <p className='mr-14 shrink-0 pl-4 text-title-3 text-text-primary'>
            {getPriceText({ price: discountPrice ?? originalPrice })}
          </p>
          <div className='mr-2'>
            <PurchaseLink titleId={titleId} url={url} />
          </div>
        </>
      )}
      <div
        className={clsx(
          isExpanded &&
            'col-start-2 row-start-1 self-start justify-self-end pt-0.5',
        )}
      >
        <Button
          icon={
            <img
              alt=''
              className={isExpanded ? 'rotate-180' : 'mt-1'}
              height={8}
              src='/images/icon_caret_large.svg'
              width={14}
            />
          }
          aria-describedby={titleId}
          aria-expanded={isExpanded}
          label='상세보기'
          size={BUTTON_SIZES.H_48}
          variant={BUTTON_VARIANTS.SUBTLE}
          onClick={onDetailToggle}
        />
      </div>
      {isExpanded && (
        <div className='col-start-2 row-start-1 flex w-60 flex-col gap-8 self-end justify-self-end'>
          <BookListItemDetailPrice
            discountPrice={discountPrice}
            originalPrice={originalPrice}
          />
          <PurchaseLink titleId={titleId} url={url} isFullWidth />
        </div>
      )}
    </li>
  );
};

export default memo(BookListItem);
