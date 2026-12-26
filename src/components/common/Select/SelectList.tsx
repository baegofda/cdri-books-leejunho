import type { SelectListProps } from '@/components/common/Select/Select.types';
import useSelectContext from '@/components/common/Select/useSelectContext';

const SelectList = ({ children }: SelectListProps) => {
  const { 'aria-label': ariaLabel, listId, isOpen } = useSelectContext();

  return (
    <div
      aria-label={ariaLabel}
      className='absolute top-full z-10 mt-1.5 w-full bg-palette-white shadow-[0_0_4px_0_#00000040]'
      hidden={!isOpen}
      id={listId}
      role='listbox'
    >
      {children}
    </div>
  );
};

export default SelectList;
