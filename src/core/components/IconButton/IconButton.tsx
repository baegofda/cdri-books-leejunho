import clsx from 'clsx';

import { ICON_BUTTON_SIZE_STYLES } from '@/core/components/IconButton/constants';
import type { IconButtonProps } from '@/core/components/IconButton/types';
import { ROOT_FONT_SIZE_PX } from '@/core/constants/unit';

const IconButton = ({
  icon,
  iconSize,
  padding = 0,
  type = 'button',
  ...buttonProps
}: IconButtonProps) => {
  return (
    <button
      className='group flex cursor-pointer rounded-sm focus-outline disabled:cursor-not-allowed disabled:opacity-40'
      style={{ padding: `${padding / ROOT_FONT_SIZE_PX}rem` }}
      type={type}
      {...buttonProps}
    >
      <span
        className={clsx(
          'flex items-center justify-center group-enabled:group-hover:opacity-70 group-enabled:group-active:opacity-70',
          ICON_BUTTON_SIZE_STYLES[iconSize],
        )}
        aria-hidden='true'
      >
        {icon}
      </span>
    </button>
  );
};

export default IconButton;
