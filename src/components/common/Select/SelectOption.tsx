import { type MouseEvent, useId } from 'react';

import type { SelectOptionProps } from '@/components/common/Select/Select.types';
import useSelectContext from '@/components/common/Select/useSelectContext';

const SelectOption = ({ value, label }: SelectOptionProps) => {
  const id = useId();
  const {
    value: selectedValue,
    onChange,
    activeId,
    closeList,
  } = useSelectContext();

  if (value === selectedValue) return null;

  const onMouseDown = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
  };

  const handleOptionClick = () => {
    onChange(value);
    closeList();
  };

  return (
    <button
      aria-selected={activeId === id}
      className='block w-full cursor-pointer py-2 pl-2 text-left text-body-2 text-text-subtitle hover:bg-palette-light-gray hover:text-text-primary aria-selected:bg-palette-light-gray aria-selected:text-text-primary'
      id={id}
      role='option'
      tabIndex={-1}
      type='button'
      onClick={handleOptionClick}
      onMouseDown={onMouseDown}
    >
      {label}
    </button>
  );
};

export default SelectOption;
