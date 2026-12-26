import type { KeyboardEvent, MouseEvent } from 'react';

import useSelectContext from '@/core/components/Select/hooks/useSelectContext';
import type { SelectTriggerProps } from '@/core/components/Select/types';
import { KEYBOARD_KEYS } from '@/core/constants/keyboardKeys';

const SelectTrigger = ({ label }: SelectTriggerProps) => {
  const {
    'aria-label': ariaLabel,
    disabled,
    listId,
    isOpen,
    activeId,
    openList,
    closeList,
  } = useSelectContext();

  const getOptionIds = () =>
    Array.from(
      document.getElementById(listId)?.querySelectorAll('[role="option"]') ??
        [],
      (option) => option.id,
    );

  const handleTriggerClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.currentTarget.focus();

    if (isOpen) {
      closeList();

      return;
    }

    openList({});
  };

  const handleSelectKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    event.preventDefault();

    if (!isOpen) {
      openList({ nextActiveId: getOptionIds()[0] });

      return;
    }

    if (activeId) {
      document.getElementById(activeId)?.click();
    }

    closeList();
  };

  const handleArrowDownKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    event.preventDefault();

    const optionIds = getOptionIds();

    if (!isOpen) {
      openList({ nextActiveId: optionIds[0] });

      return;
    }

    const nextIndex = optionIds.indexOf(activeId ?? '') + 1;
    openList({
      nextActiveId: optionIds[Math.min(nextIndex, optionIds.length - 1)],
    });
  };

  const handleArrowUpKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    event.preventDefault();

    const optionIds = getOptionIds();
    const activeIndex = optionIds.indexOf(activeId ?? '');

    if (!isOpen || activeIndex === -1) {
      openList({ nextActiveId: optionIds.at(-1) });

      return;
    }

    openList({ nextActiveId: optionIds[Math.max(activeIndex - 1, 0)] });
  };

  const handleEdgeKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!isOpen) return;

    event.preventDefault();
    openList({
      nextActiveId: getOptionIds().at(
        event.key === KEYBOARD_KEYS.HOME ? 0 : -1,
      ),
    });
  };

  const handleEscapeKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!isOpen) return;

    event.preventDefault();
    event.stopPropagation();
    closeList();
  };

  const keyDownHandlers = {
    [KEYBOARD_KEYS.ENTER]: handleSelectKeyDown,
    [KEYBOARD_KEYS.SPACE]: handleSelectKeyDown,
    [KEYBOARD_KEYS.ARROW_DOWN]: handleArrowDownKeyDown,
    [KEYBOARD_KEYS.ARROW_UP]: handleArrowUpKeyDown,
    [KEYBOARD_KEYS.HOME]: handleEdgeKeyDown,
    [KEYBOARD_KEYS.END]: handleEdgeKeyDown,
    [KEYBOARD_KEYS.ESCAPE]: handleEscapeKeyDown,
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    keyDownHandlers[event.key as keyof typeof keyDownHandlers]?.(event);
  };

  const onKeyUp = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === KEYBOARD_KEYS.SPACE) {
      event.preventDefault();
    }
  };

  return (
    <button
      aria-activedescendant={activeId}
      aria-controls={listId}
      aria-expanded={isOpen}
      aria-haspopup='listbox'
      aria-label={ariaLabel}
      className='flex h-9 w-full cursor-pointer items-start justify-between border-b border-[#d2d6da] pr-1 pl-2 text-body-2-b text-text-primary outline-none focus-visible:border-b-2 focus-visible:border-palette-primary focus-visible:bg-palette-light-gray enabled:hover:bg-palette-light-gray disabled:cursor-not-allowed disabled:opacity-40'
      disabled={disabled}
      role='combobox'
      type='button'
      onBlur={closeList}
      onClick={handleTriggerClick}
      onKeyDown={onKeyDown}
      onKeyUp={onKeyUp}
    >
      <span className='pt-3'>{label}</span>
      <img
        alt=''
        className='mt-2'
        height={20}
        src='/images/icon_caret.svg'
        width={20}
      />
    </button>
  );
};

export default SelectTrigger;
