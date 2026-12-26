import clsx from 'clsx';

import { ICON_BUTTON_SIZES, IconButton } from '@/core/components/IconButton';
import { SEARCH_HISTORY_ITEM_STYLES } from '@/domains/books/libraries/search/components/SearchHistory/constants';
import type { SearchHistoryItemProps } from '@/domains/books/libraries/search/components/SearchHistory/types';

const SearchHistoryItem = ({
  cellId,
  label,
  isActive,
  onDeleteClick,
  onSearchClick,
}: SearchHistoryItemProps) => {
  return (
    <div
      className={clsx(
        'mx-2 flex items-center gap-4 rounded-lg pr-4.25',
        isActive
          ? SEARCH_HISTORY_ITEM_STYLES.ACTIVE
          : SEARCH_HISTORY_ITEM_STYLES.DEFAULT,
      )}
      role='row'
    >
      <div
        aria-selected={isActive}
        className='min-w-0 flex-1'
        id={cellId}
        role='gridcell'
      >
        <button
          className='block w-full cursor-pointer truncate py-2 pl-10.75 text-left text-caption leading-6 outline-none'
          title={label}
          type='button'
          onClick={onSearchClick}
        >
          {label}
        </button>
      </div>
      <div className='shrink-0' role='gridcell'>
        <IconButton
          icon={
            <img alt='' height={24} src='/images/icon_close.svg' width={24} />
          }
          aria-label={`${label} 검색기록 삭제`}
          iconSize={ICON_BUTTON_SIZES.LARGE}
          onClick={onDeleteClick}
        />
      </div>
    </div>
  );
};

export default SearchHistoryItem;
