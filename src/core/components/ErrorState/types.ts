import type { AriaRole, ComponentPropsWithRef } from 'react';

import type { ButtonProps } from '@/core/components/Button';

export interface ErrorStateProps {
  message: string;
  messageRole?: Extract<AriaRole, 'alert'>;
  messageRef?: ComponentPropsWithRef<'p'>['ref'];
  retryButtonRef?: ButtonProps['ref'];
  onRetryClick: NonNullable<ButtonProps['onClick']>;
}
