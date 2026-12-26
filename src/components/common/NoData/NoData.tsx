import emptyBook from '@/assets/search_empty_book.png';
import type { NoDataProps } from '@/components/common/NoData/NoData.types';

const NoData = ({ message }: NoDataProps) => {
  return (
    <div className='flex w-40 flex-col items-center gap-6'>
      <img alt='' height={80} src={emptyBook} width={80} />
      <p className='text-caption whitespace-nowrap text-text-secondary'>
        {message}
      </p>
    </div>
  );
};

export default NoData;
