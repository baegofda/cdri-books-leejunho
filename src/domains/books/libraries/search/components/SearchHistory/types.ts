import type { MouseEventHandler, PropsWithChildren } from 'react';

export interface SearchHistoryProps extends PropsWithChildren {
  id: string;
  isOpen: boolean;
}

export interface SearchHistoryItemProps {
  cellId: string;
  label: string;
  isActive: boolean;
  onDeleteClick: MouseEventHandler<HTMLButtonElement>;
  onSearchClick: () => void;
}
