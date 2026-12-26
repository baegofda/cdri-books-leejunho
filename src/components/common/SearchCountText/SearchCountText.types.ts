import type { ComponentPropsWithRef } from 'react';

export interface SearchCountTextProps extends Pick<
  ComponentPropsWithRef<'p'>,
  'ref'
> {
  label: string;
  count: number;
}
