import type { PropsWithChildren } from 'react';

export interface SelectOpenListParams {
  nextActiveId?: string;
}

export interface SelectContextValue {
  value: string;
  onChange: (value: string) => void;
  'aria-label': string;
  disabled?: boolean;
  listId: string;
  isOpen: boolean;
  activeId?: string;
  openList: (params: SelectOpenListParams) => void;
  closeList: () => void;
}

export interface SelectRootProps
  extends
    PropsWithChildren,
    Pick<
      SelectContextValue,
      'value' | 'onChange' | 'aria-label' | 'disabled'
    > {}

export interface SelectTriggerProps {
  label: string;
}

export interface SelectListProps extends PropsWithChildren {}

export interface SelectOptionProps {
  value: string;
  label: string;
}
