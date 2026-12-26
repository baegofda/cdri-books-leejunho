import type { ComponentPropsWithRef } from 'react';

import type { TEXT_INPUT_VARIANTS } from '@/core/components/TextInput/constants';

export type TextInputVariant =
  (typeof TEXT_INPUT_VARIANTS)[keyof typeof TEXT_INPUT_VARIANTS];

export interface TextInputProps extends Omit<
  ComponentPropsWithRef<'input'>,
  'children' | 'className' | 'style' | 'type' | 'value'
> {
  'aria-label': string;
  value: string;
  variant: TextInputVariant;
}
