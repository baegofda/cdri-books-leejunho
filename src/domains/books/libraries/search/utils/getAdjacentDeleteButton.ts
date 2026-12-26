import type { AdjacentDeleteButtonParams } from '@/domains/books/libraries/search/types/searchHistory';

export const getAdjacentDeleteButton = ({
  row,
}: AdjacentDeleteButtonParams) => {
  const adjacentRow = row.nextElementSibling ?? row.previousElementSibling;

  return adjacentRow?.querySelector<HTMLButtonElement>(
    '[role="gridcell"]:last-child button',
  );
};
