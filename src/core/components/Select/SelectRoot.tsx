import { useId, useState } from 'react';

import { SelectContext } from '@/core/components/Select/selectContext';
import type { SelectRootProps } from '@/core/components/Select/types';

const SelectRoot = ({ children, ...selectProps }: SelectRootProps) => {
  const listId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>();

  const openList = (nextActiveId?: string) => {
    setIsOpen(true);
    setActiveId(nextActiveId);
  };

  const closeList = () => {
    setIsOpen(false);
    setActiveId(undefined);
  };

  return (
    <SelectContext
      value={{
        ...selectProps,
        listId,
        isOpen,
        activeId,
        openList,
        closeList,
      }}
    >
      <div className='relative w-25'>{children}</div>
    </SelectContext>
  );
};

export default SelectRoot;
