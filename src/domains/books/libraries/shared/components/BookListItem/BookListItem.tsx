import { Button } from '@/core/components/Button';
import { BUTTON_SIZES, BUTTON_VARIANTS } from '@/core/constants/button';
import type { BookListItemProps } from '@/domains/books/libraries/shared/components/BookListItem/types';
import { BookThumbnail } from '@/domains/books/libraries/shared/components/BookThumbnail';
import { getBookPrice } from '@/domains/books/libraries/shared/utils/getBookPrice';

const BookListItem = ({ book }: BookListItemProps) => {
  const { title, authors, thumbnail } = book;
  const { originalPrice, discountPrice } = getBookPrice(book);
  const authorNames = authors.join(', ');

  return (
    <li className='flex items-center border-b border-[#d2d6da] pt-4 pr-4 pb-3.75 pl-12'>
      <div className='mr-12 shrink-0'>
        <BookThumbnail thumbnail={thumbnail} title={title} />
      </div>
      <div className='mr-auto flex max-w-102 min-w-0 items-center gap-4'>
        <strong
          className='truncate text-title-3 leading-6.5 text-text-primary'
          title={title}
        >
          {title}
        </strong>
        {authors.length > 0 && (
          <p
            className='max-w-max shrink-0 grow basis-30 truncate text-body-2 leading-5.5 text-text-secondary'
            title={authorNames}
          >
            {authorNames}
          </p>
        )}
      </div>
      <p className='mr-14 shrink-0 pl-4 text-title-3 text-text-primary'>
        {`${(discountPrice ?? originalPrice).toLocaleString('ko-KR')}원`}
      </p>
      <div className='flex gap-2'>
        <Button
          label='구매하기'
          size={BUTTON_SIZES.H_48}
          variant={BUTTON_VARIANTS.PRIMARY}
        />
        <Button
          icon={
            <img
              alt=''
              className='mt-1'
              height={8}
              src='/images/icon_caret_large.svg'
              width={14}
            />
          }
          label='상세보기'
          size={BUTTON_SIZES.H_48}
          variant={BUTTON_VARIANTS.SUBTLE}
        />
      </div>
    </li>
  );
};

export default BookListItem;
