import type { SearchHistoryProps } from '@/domains/books/libraries/search/components/SearchHistory/types';

const SearchHistoryRoot = ({ id, isOpen, children }: SearchHistoryProps) => {
  return (
    <div
      aria-label='검색기록'
      className='pt-1.75 pb-4'
      hidden={!isOpen}
      id={id}
      role='grid'
    >
      {children}
    </div>
  );
};

export default SearchHistoryRoot;
