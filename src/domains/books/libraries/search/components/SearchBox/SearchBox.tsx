import clsx from 'clsx';
import {
  type ChangeEvent,
  type MouseEvent,
  type SubmitEvent,
  useState,
} from 'react';

import { TEXT_INPUT_VARIANTS, TextInput } from '@/core/components/TextInput';
import type { SearchBoxProps } from '@/domains/books/libraries/search/components/SearchBox/types';
import { SearchHistory } from '@/domains/books/libraries/search/components/SearchHistory';
import useSearchHistoryList from '@/domains/books/libraries/search/hooks/useSearchHistoryList';
import { getSearchHistoryCellId } from '@/domains/books/libraries/search/utils/getSearchHistoryCellId';

const SearchBox = ({
  defaultValue,
  searchHistories,
  onSearchHistoryDelete,
  onSearchSubmit,
}: SearchBoxProps) => {
  const [value, setValue] = useState(defaultValue);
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

  return (
    <form className='relative flex' role='search' onSubmit={onFormSubmit}>
      <div className='h-12.5 w-120'>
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
      </div>
    </form>
  );
};

export default SearchBox;
