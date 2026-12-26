import clsx from 'clsx';
import type { KeyboardEvent } from 'react';

import { IconButton } from '@/core/components/IconButton';
import { KEYBOARD_KEYS } from '@/core/constants/keyboardKeys';
import {
  FAVORITE_BUTTON_SIZES,
  FAVORITE_ICON_SOURCES,
} from '@/domains/books/libraries/shared/components/FavoriteButton/constants';
import type { FavoriteButtonProps } from '@/domains/books/libraries/shared/components/FavoriteButton/types';

const FavoriteButton = ({
  title,
  size,
  isFavorite,
  onClick,
}: FavoriteButtonProps) => {
  const { line, fill } = FAVORITE_ICON_SOURCES[size];
  const isSmallLine = size === FAVORITE_BUTTON_SIZES.SMALL && !isFavorite;
  const iconClassName = clsx(
    isSmallLine && 'drop-shadow-[0_0_1px_rgb(0_0_0/0.4)]',
  );

  const onRepeatedEnterPrevent = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!event.repeat || event.key !== KEYBOARD_KEYS.ENTER) return;

    event.preventDefault();
  };

  return (
    <IconButton
      icon={
        <img
          alt=''
          className={iconClassName}
          height={size}
          src={isFavorite ? fill : line}
          width={size}
        />
      }
      aria-label={`${title} 찜하기`}
      aria-pressed={isFavorite}
      iconSize={size}
      onClick={onClick}
      onKeyDown={onRepeatedEnterPrevent}
    />
  );
};

export default FavoriteButton;
