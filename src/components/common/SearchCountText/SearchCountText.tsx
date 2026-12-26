import type { SearchCountTextProps } from '@/components/common/SearchCountText/SearchCountText.types';

const SearchCountText = ({ label, count, ref }: SearchCountTextProps) => {
  return (
    <p
      className='flex w-fit gap-4 rounded-sm text-caption leading-6 text-text-primary focus-outline-wide'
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
