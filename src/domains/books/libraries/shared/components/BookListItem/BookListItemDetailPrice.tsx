import type { BookListItemDetailPriceProps } from '@/domains/books/libraries/shared/components/BookListItem/types';
import { getPriceText } from '@/domains/books/libraries/shared/utils/getPriceText';

const BookListItemDetailPrice = ({
  originalPrice,
  discountPrice,
}: BookListItemDetailPriceProps) => {
  const hasDiscount = discountPrice !== undefined;

  return (
    <dl className='flex flex-col gap-3 pr-1 text-title-3 text-text-primary'>
      <div className='flex items-center justify-end gap-2'>
        <dt className='text-small text-text-subtitle'>원가</dt>
        <dd>
          {hasDiscount ? (
            <s className='block leading-6.5 font-[350]'>
              {getPriceText({ price: originalPrice })}
            </s>
          ) : (
            getPriceText({ price: originalPrice })
          )}
        </dd>
      </div>
      {hasDiscount && (
        <div className='flex items-center justify-end gap-2'>
          <dt className='text-small text-text-subtitle'>할인가</dt>
          <dd>{getPriceText({ price: discountPrice })}</dd>
        </div>
      )}
    </dl>
  );
};

export default BookListItemDetailPrice;
