import clsx from 'clsx';
import {
  type ChangeEvent,
  type MouseEvent,
  type SubmitEvent,
  useState,
} from 'react';

import { TEXT_INPUT_VARIANTS, TextInput } from '@/core/components/TextInput';
import type { BookSearchCondition } from '@/domains/books/api/types';
import { DetailSearchPopup } from '@/domains/books/libraries/search/components/DetailSearchPopup';
import type { SearchBoxProps } from '@/domains/books/libraries/search/components/SearchBox/types';
import { SearchHistory } from '@/domains/books/libraries/search/components/SearchHistory';
import useDetailSearchPopup from '@/domains/books/libraries/search/hooks/useDetailSearchPopup';
import useSearchHistoryList from '@/domains/books/libraries/search/hooks/useSearchHistoryList';
import { getSearchHistoryCellId } from '@/domains/books/libraries/search/utils/getSearchHistoryCellId';

const SearchBox = ({
  condition,
  searchHistories,
  onDetailSearchSubmit,
  onSearchHistoryDelete,
  onSearchSubmit,
}: SearchBoxProps) => {
  const hasDetailCondition = Boolean(condition.query && condition.target);
  const [value, setValue] = useState(hasDetailCondition ? '' : condition.query);
  const {
    areaRef: detailAreaRef,
    triggerRef: detailTriggerRef,
    isOpen: isDetailOpen,
    onPopupClose,
    onPopupDismiss,
    onTriggerClick,
  } = useDetailSearchPopup();
  const {
    listId,
    inputRef,
    isOpen,
    activeIndex,
    activeQuery,
    activeCellId,
    areaHandlers,
    onActiveQueryClear,
    onDeleteFocusMove,
    onInputBlur,
    onInputKeyDown,
    onListOpen,
  } = useSearchHistoryList({ searchHistories });

  const onFormSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = activeQuery ?? value.trim();

    if (query === '') return;

    onSearchSubmit(query);
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    setValue(event.target.value);
    onActiveQueryClear();
  };

  const handleDeleteClick = (
    event: MouseEvent<HTMLButtonElement>,
    query: string,
  ) => {
    onDeleteFocusMove(event);
    onSearchHistoryDelete(query);
  };

  const handleDetailSearchSubmit = (nextCondition: BookSearchCondition) => {
    onDetailSearchSubmit(nextCondition);
    onPopupDismiss();
  };

  return (
    <div className='relative flex gap-4'>
      <form className='h-12.5 w-120' role='search' onSubmit={onFormSubmit}>
        <div
          className={clsx(
            'w-120',
            isOpen &&
              'absolute top-0.25 left-0 z-10 rounded-3xl bg-palette-light-gray',
          )}
          role='presentation'
          {...areaHandlers}
        >
          <TextInput
            aria-activedescendant={activeCellId}
            aria-autocomplete='none'
            aria-controls={listId}
            aria-expanded={isOpen}
            aria-haspopup='grid'
            aria-label='도서 검색어'
            placeholder='검색어를 입력하세요'
            ref={inputRef}
            role='combobox'
            value={value}
            variant={TEXT_INPUT_VARIANTS.SEARCH}
            onBlur={onInputBlur}
            onChange={handleInputChange}
            onClick={onListOpen}
            onKeyDown={onInputKeyDown}
          />
          <SearchHistory id={listId} isOpen={isOpen}>
            {searchHistories.map((query, index) => (
              <SearchHistory.Item
                cellId={getSearchHistoryCellId({ listId, index })}
                isActive={index === activeIndex}
                key={query}
                label={query}
                onDeleteClick={(event) => handleDeleteClick(event, query)}
                onSearchClick={() => onSearchSubmit(query)}
              />
            ))}
          </SearchHistory>
        </div>
      </form>
      <div className='relative pt-[0.55125rem]'>
        <div className='contents' ref={detailAreaRef}>
          <button
            aria-expanded={isDetailOpen}
            aria-haspopup='dialog'
            className='flex h-9 cursor-pointer items-center justify-center rounded-lg border border-text-subtitle px-2.25 text-body-2 whitespace-nowrap text-text-subtitle focus-outline hover:bg-palette-light-gray hover:text-text-secondary active:bg-palette-light-gray active:text-text-secondary'
            ref={detailTriggerRef}
            type='button'
            onClick={onTriggerClick}
          >
            상세검색
          </button>
          {isDetailOpen && (
            <DetailSearchPopup
              defaultCondition={hasDetailCondition ? condition : { query: '' }}
              onClose={onPopupClose}
              onSearchSubmit={handleDetailSearchSubmit}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchBox;
