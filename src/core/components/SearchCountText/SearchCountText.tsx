import type { SearchCountTextProps } from '@/core/components/SearchCountText/types';

const SearchCountText = ({ label, count, ref }: SearchCountTextProps) => {
  return (
    <p
      className='flex gap-4 text-caption leading-6 text-text-primary outline-none'
      ref={ref}
      tabIndex={-1}
    >
      <span>{label}</span>{' '}
      <span>
        총{' '}
        <span className='text-palette-primary'>
          {count.toLocaleString('ko-KR')}
        </span>
        건
      </span>
    </p>
  );
};

export default SearchCountText;
