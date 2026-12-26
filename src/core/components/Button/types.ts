import type { ButtonHTMLAttributes, ReactNode } from 'react';

import type { BUTTON_SIZES, BUTTON_VARIANTS } from '@/core/constants/button';

export type ButtonVariant =
  (typeof BUTTON_VARIANTS)[keyof typeof BUTTON_VARIANTS];

export type ButtonSize = (typeof BUTTON_SIZES)[keyof typeof BUTTON_SIZES];

export interface ButtonStyleParams {
  variant: ButtonVariant;
  size: ButtonSize;
  isFullWidth?: boolean;
  hasIcon?: boolean;
}

export interface ButtonProps
  extends
    Omit<
      ButtonHTMLAttributes<HTMLButtonElement>,
      'children' | 'className' | 'style'
    >,
    Omit<ButtonStyleParams, 'hasIcon'> {
  label: string;
  icon?: ReactNode;
}
