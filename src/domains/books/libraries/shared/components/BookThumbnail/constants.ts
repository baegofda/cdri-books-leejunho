export const BOOK_THUMBNAIL_SIZES = {
  SMALL: 'small',
  LARGE: 'large',
} as const;

export const BOOK_THUMBNAIL_SIZE_STYLES = {
  [BOOK_THUMBNAIL_SIZES.SMALL]: 'h-17 w-12',
  [BOOK_THUMBNAIL_SIZES.LARGE]: 'h-70 w-52.5',
};

export const BOOK_THUMBNAIL_IMAGE_SIZES = {
  [BOOK_THUMBNAIL_SIZES.SMALL]: { width: 48, height: 68 },
  [BOOK_THUMBNAIL_SIZES.LARGE]: { width: 210, height: 280 },
};
