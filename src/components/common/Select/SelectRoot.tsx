import { useId, useState } from 'react';

import type { SelectRootProps } from '@/components/common/Select/Select.types';
import { SelectContext } from '@/components/common/Select/selectContext';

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
