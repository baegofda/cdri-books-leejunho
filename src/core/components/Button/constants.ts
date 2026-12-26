import { BUTTON_SIZES, BUTTON_VARIANTS } from '@/core/constants/button';

export const BUTTON_VARIANT_STYLES = {
  [BUTTON_VARIANTS.PRIMARY]:
    'bg-palette-primary text-palette-white not-disabled:hover:bg-[#3a6dd0] not-disabled:active:bg-[#3a6dd0]',
  [BUTTON_VARIANTS.SUBTLE]:
    'bg-palette-light-gray text-text-secondary not-disabled:hover:bg-[#e9ecef] not-disabled:active:bg-[#e9ecef]',
};

export const BUTTON_SIZE_STYLES = {
  [BUTTON_SIZES.H_48]: 'h-12 text-caption',
  [BUTTON_SIZES.H_36]: 'h-9 text-body-2',
};
