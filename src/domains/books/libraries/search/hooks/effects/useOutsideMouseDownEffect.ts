import { useEffect, useEffectEvent } from 'react';

import type { OutsideMouseDownEffectParams } from '@/domains/books/libraries/search/types/detailSearch';
import { getIsPageScrollbarPoint } from '@/domains/books/libraries/search/utils/getIsPageScrollbarPoint';

const useOutsideMouseDownEffect = ({
  areaRef,
  isActive,
  onOutsideMouseDown,
}: OutsideMouseDownEffectParams) => {
  const onDocumentMouseDown = useEffectEvent((event: MouseEvent) => {
    const { target } = event;

    if (target instanceof Node && areaRef.current?.contains(target)) return;

    if (getIsPageScrollbarPoint(event)) return;

    onOutsideMouseDown();
  });

  useEffect(() => {
    if (!isActive) return;

    const onMouseDown = (event: MouseEvent) => onDocumentMouseDown(event);
    document.addEventListener('mousedown', onMouseDown);

    return () => document.removeEventListener('mousedown', onMouseDown);
  }, [isActive]);
};

export default useOutsideMouseDownEffect;
