import { type SubmitEvent, useState } from 'react';

import { TEXT_INPUT_VARIANTS, TextInput } from '@/core/components/TextInput';
import type { SearchBoxProps } from '@/domains/books/libraries/search/components/SearchBox/types';

const SearchBox = ({ defaultValue, onSearchSubmit }: SearchBoxProps) => {
  const [value, setValue] = useState(defaultValue);

  const onFormSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = value.trim();

    if (query === '') return;

    onSearchSubmit(query);
  };

  return (
    <form className='flex' role='search' onSubmit={onFormSubmit}>
      <TextInput
        aria-label='도서 검색어'
        placeholder='검색어를 입력하세요'
        value={value}
        variant={TEXT_INPUT_VARIANTS.SEARCH}
        onChange={({ target }) => setValue(target.value)}
      />
    </form>
  );
};

export default SearchBox;
