import { useRef, useState } from 'react';

import useOutsideMouseDownEffect from '@/domains/books/libraries/search/hooks/effects/useOutsideMouseDownEffect';

const useDetailSearchPopup = () => {
  const areaRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  const onPopupDismiss = () => setIsOpen(false);

  useOutsideMouseDownEffect({
    areaRef,
    isActive: isOpen,
    onOutsideMouseDown: onPopupDismiss,
  });

  const handlePopupClose = () => {
    triggerRef.current?.focus();
    onPopupDismiss();
  };

  const handleTriggerClick = () => {
    if (isOpen) {
      handlePopupClose();

      return;
    }

    setIsOpen(true);
  };

  return {
    areaRef,
    triggerRef,
    isOpen,
    onPopupClose: handlePopupClose,
    onPopupDismiss,
    onTriggerClick: handleTriggerClick,
  };
};

export default useDetailSearchPopup;
