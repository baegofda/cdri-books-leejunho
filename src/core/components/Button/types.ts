import type { ButtonHTMLAttributes, ReactNode } from 'react';

import type { BUTTON_SIZES, BUTTON_VARIANTS } from '@/core/constants/button';

export type ButtonVariant =
  (typeof BUTTON_VARIANTS)[keyof typeof BUTTON_VARIANTS];

export type ButtonSize = (typeof BUTTON_SIZES)[keyof typeof BUTTON_SIZES];

export interface ButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'children' | 'className' | 'style'
> {
  label: string;
  variant: ButtonVariant;
  size: ButtonSize;
  icon?: ReactNode;
  isFullWidth?: boolean;
}
