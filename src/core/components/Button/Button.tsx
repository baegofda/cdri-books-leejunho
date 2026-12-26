import clsx from 'clsx';

import {
  BUTTON_SIZE_STYLES,
  BUTTON_VARIANT_STYLES,
} from '@/core/components/Button/constants';
import type { ButtonProps } from '@/core/components/Button/types';

const Button = ({
  label,
  variant,
  size,
  icon,
  type = 'button',
  isFullWidth,
  ...buttonProps
}: ButtonProps) => {
  return (
    <button
      className={clsx(
        'flex shrink-0 cursor-pointer items-center rounded-lg whitespace-nowrap focus-outline disabled:cursor-not-allowed disabled:opacity-40',
        BUTTON_VARIANT_STYLES[variant],
        BUTTON_SIZE_STYLES[size],
        isFullWidth ? 'w-full' : 'w-28.75',
        icon ? 'gap-1.25 pl-5' : 'justify-center',
      )}
      type={type}
      {...buttonProps}
    >
      {label}
      {icon}
    </button>
  );
};

export default Button;
