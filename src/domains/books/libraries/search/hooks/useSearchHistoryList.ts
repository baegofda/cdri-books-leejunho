import {
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  useId,
  useRef,
  useState,
} from 'react';

import { KEYBOARD_KEYS } from '@/core/constants/keyboardKeys';
import type { SearchHistoryListParams } from '@/domains/books/libraries/search/types/searchHistory';
import { getAdjacentDeleteButton } from '@/domains/books/libraries/search/utils/getAdjacentDeleteButton';
import { getSearchHistoryCellId } from '@/domains/books/libraries/search/utils/getSearchHistoryCellId';

const useSearchHistoryList = ({ searchHistories }: SearchHistoryListParams) => {
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const hasLeftAreaRef = useRef(true);
  const [isExpanded, setIsExpanded] = useState(false);
  const [selectedQuery, setSelectedQuery] = useState<string>();

  const historyCount = searchHistories.length;
  const isOpen = isExpanded && historyCount > 0;
  const activeIndex =
    isOpen && selectedQuery !== undefined
      ? searchHistories.indexOf(selectedQuery)
      : -1;
  const hasActiveQuery = activeIndex !== -1;

  const onListOpen = () => setIsExpanded(true);

  const onActiveQueryClear = () => setSelectedQuery(undefined);

  const handleListClose = () => {
    setIsExpanded(false);
    onActiveQueryClear();
  };

  const onAreaFocus = () => {
    if (!hasLeftAreaRef.current) return;

    hasLeftAreaRef.current = false;
    onListOpen();
  };

  const onAreaBlur = (event: FocusEvent<HTMLDivElement>) => {
    const { currentTarget, relatedTarget } = event;
    const isWindowSwitching = currentTarget.contains(document.activeElement);

    if (isWindowSwitching || currentTarget.contains(relatedTarget)) return;

    hasLeftAreaRef.current = true;
    handleListClose();
  };

  const onInputBlur = () => {
    if (document.activeElement === inputRef.current) return;

    onActiveQueryClear();
  };

  const onAreaMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === inputRef.current) return;

    event.preventDefault();
  };

  const handleAreaKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== KEYBOARD_KEYS.ESCAPE || !isOpen) return;

    event.preventDefault();
    inputRef.current?.focus();
    handleListClose();
  };

  const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const { isComposing } = event.nativeEvent;
    const hasModifier =
      event.shiftKey || event.metaKey || event.altKey || event.ctrlKey;
    const isArrowDown = event.key === KEYBOARD_KEYS.ARROW_DOWN;
    const isArrowUp = event.key === KEYBOARD_KEYS.ARROW_UP;

    if (!isArrowDown && !isArrowUp) return;

    if (isComposing || hasModifier || historyCount === 0) return;

    event.preventDefault();
    const nextIndex = isArrowDown
      ? (activeIndex + 1) % historyCount
      : Math.max(activeIndex, 0) - 1;
    setSelectedQuery(searchHistories.at(nextIndex));
    onListOpen();
  };

  const onDeleteFocusMove = (event: MouseEvent<HTMLButtonElement>) => {
    const row = event.currentTarget.closest('[role="row"]');

    if (!row?.contains(document.activeElement)) return;

    const nextTarget = getAdjacentDeleteButton({ row }) ?? inputRef.current;
    nextTarget?.focus();
  };

  return {
    listId,
    inputRef,
    isOpen,
    activeIndex,
    activeQuery: hasActiveQuery ? selectedQuery : undefined,
    activeCellId: hasActiveQuery
      ? getSearchHistoryCellId({ listId, index: activeIndex })
      : undefined,
    areaHandlers: {
      onBlur: onAreaBlur,
      onFocus: onAreaFocus,
      onKeyDown: handleAreaKeyDown,
      onMouseDown: onAreaMouseDown,
    },
    onActiveQueryClear,
    onDeleteFocusMove,
    onInputBlur,
    onInputKeyDown: handleInputKeyDown,
    onListOpen,
  };
};

export default useSearchHistoryList;
