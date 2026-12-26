import type { NoDataProps } from '@/core/components/NoData/types';

const NoData = ({ message }: NoDataProps) => {
  return (
    <div className='flex w-40 flex-col items-center gap-6'>
      <img alt='' height={80} src='/images/search_empty_book.png' width={80} />
      <p className='text-caption whitespace-nowrap text-text-secondary'>
        {message}
      </p>
    </div>
  );
};

export default NoData;
