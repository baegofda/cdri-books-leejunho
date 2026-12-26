import { ICON_BUTTON_SIZES } from '@/core/components/IconButton';

export const FAVORITE_BUTTON_SIZES = {
  SMALL: ICON_BUTTON_SIZES.SMALL,
  LARGE: ICON_BUTTON_SIZES.LARGE,
} as const;

export const FAVORITE_ICON_SOURCES = {
  [FAVORITE_BUTTON_SIZES.SMALL]: {
    line: '/images/favorite_mark_line_small.svg',
    fill: '/images/favorite_mark_fill_small.svg',
  },
  [FAVORITE_BUTTON_SIZES.LARGE]: {
    line: '/images/favorite_mark_line.svg',
    fill: '/images/favorite_mark_fill.svg',
  },
};
