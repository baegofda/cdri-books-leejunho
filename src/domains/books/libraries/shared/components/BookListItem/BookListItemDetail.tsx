import type { BookListItemDetailProps } from '@/domains/books/libraries/shared/components/BookListItem/types';
import { getDecodedText } from '@/domains/books/libraries/shared/utils/getDecodedText';

const BookListItemDetail = ({
  contents,
  children,
}: BookListItemDetailProps) => {
  const description = getDecodedText({ text: contents });

  return (
    <div className='col-start-2 row-start-1 min-w-0 pt-5'>
      {children}
      {description !== '' && (
        <div className='flex w-90 flex-col gap-4.5 pt-5.5'>
          <strong className='text-body-2-b text-text-primary'>책 소개</strong>
          <p className='line-clamp-11 text-small leading-4 wrap-break-word whitespace-pre-line text-text-primary'>
            {description}
          </p>
        </div>
      )}
    </div>
  );
};

export default BookListItemDetail;
