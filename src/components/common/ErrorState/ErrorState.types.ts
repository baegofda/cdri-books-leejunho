import type { AriaRole, ComponentPropsWithRef } from 'react';

import type { ButtonProps } from '@/components/common/Button/Button.types';

export interface ErrorStateProps {
  message: string;
  messageRole?: Extract<AriaRole, 'alert'>;
  messageRef?: ComponentPropsWithRef<'p'>['ref'];
  onRetryClick: NonNullable<ButtonProps['onClick']>;
}
