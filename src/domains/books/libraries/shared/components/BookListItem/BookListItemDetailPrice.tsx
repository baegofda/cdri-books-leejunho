import type { BookListItemDetailPriceProps } from '@/domains/books/libraries/shared/components/BookListItem/types';
import { getPriceText } from '@/domains/books/libraries/shared/utils/getPriceText';

const BookListItemDetailPrice = ({
  originalPrice,
  discountPrice,
}: BookListItemDetailPriceProps) => {
  const hasDiscount = discountPrice !== undefined;

  return (
    <dl className='grid grid-cols-[1fr_auto] items-center gap-x-2 gap-y-3 pr-1 text-title-3 text-text-primary'>
      <div className='contents'>
        <dt className='justify-self-end text-small text-text-subtitle'>원가</dt>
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
        <div className='contents'>
          <dt className='justify-self-end text-small text-text-subtitle'>
            할인가
          </dt>
          <dd>{getPriceText({ price: discountPrice })}</dd>
        </div>
      )}
    </dl>
  );
};

export default BookListItemDetailPrice;
