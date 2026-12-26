import type { ComponentPropsWithRef, ReactNode } from 'react';

import type { ICON_BUTTON_SIZES } from '@/core/components/IconButton/constants';

export type IconButtonSize =
  (typeof ICON_BUTTON_SIZES)[keyof typeof ICON_BUTTON_SIZES];

export interface IconButtonProps extends Omit<
  ComponentPropsWithRef<'button'>,
  'children' | 'className' | 'style'
> {
  'aria-label': string;
  icon: ReactNode;
  iconSize: IconButtonSize;
  padding?: number;
}
