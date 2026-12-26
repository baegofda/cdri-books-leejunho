import { TAB_STOP_SELECTOR } from '@/domains/books/libraries/search/constants/focusableSelector';
import type { NextTabStopParams } from '@/domains/books/libraries/search/types/detailSearch';

export const getNextTabStop = ({
  container,
  isBackward,
}: NextTabStopParams) => {
  const tabStops = [
    ...container.querySelectorAll<HTMLElement>(TAB_STOP_SELECTOR),
  ];
  const currentIndex = tabStops.findIndex(
    (tabStop) => tabStop === document.activeElement,
  );
  const nextIndex = isBackward
    ? Math.max(currentIndex, 0) - 1
    : (currentIndex + 1) % tabStops.length;

  return tabStops.at(nextIndex);
};
