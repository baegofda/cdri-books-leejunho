import type { RefObject } from 'react';

export interface OutsideMouseDownEffectParams {
  areaRef: RefObject<HTMLElement | null>;
  isActive: boolean;
  onOutsideMouseDown: () => void;
}

export interface PageScrollbarPointParams extends Pick<
  MouseEvent,
  'clientX' | 'clientY'
> {}

export interface InitialFocusEffectParams {
  elementRef: RefObject<HTMLElement | null>;
}

export interface NextTabStopParams {
  container: Element;
  isBackward: boolean;
}
