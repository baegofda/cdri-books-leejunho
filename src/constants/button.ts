export const BUTTON_VARIANTS = {
  PRIMARY: 'primary',
  SUBTLE: 'subtle',
} as const;

export const BUTTON_SIZES = {
  H_48: 'h-48',
  H_36: 'h-36',
} as const;

export const BUTTON_VARIANT_STYLES = {
  [BUTTON_VARIANTS.PRIMARY]:
    'bg-palette-primary text-palette-white enabled:hover:bg-[#3a6dd0] enabled:active:bg-[#3a6dd0]',
  [BUTTON_VARIANTS.SUBTLE]:
    'bg-palette-light-gray text-text-secondary enabled:hover:bg-[#e9ecef] enabled:active:bg-[#e9ecef]',
};

export const BUTTON_SIZE_STYLES = {
  [BUTTON_SIZES.H_48]: 'h-12 text-caption',
  [BUTTON_SIZES.H_36]: 'h-9 text-body-2',
};
