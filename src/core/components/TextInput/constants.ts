export const TEXT_INPUT_VARIANTS = {
  SEARCH: 'search',
  UNDERLINE: 'underline',
} as const;

export const TEXT_INPUT_WRAPPER_STYLES = {
  [TEXT_INPUT_VARIANTS.SEARCH]:
    'w-120 items-center gap-2.75 rounded-[6.25rem] bg-palette-light-gray py-2.5 pl-2.5 has-focus-visible:outline-2 has-focus-visible:outline-palette-primary',
  [TEXT_INPUT_VARIANTS.UNDERLINE]: 'min-w-0 flex-1',
};

export const TEXT_INPUT_STYLES = {
  [TEXT_INPUT_VARIANTS.SEARCH]: 'pt-0.5 text-caption text-palette-black',
  [TEXT_INPUT_VARIANTS.UNDERLINE]:
    'h-9 border-b border-palette-primary pt-3 pb-2.25 pl-[0.590625rem] text-body-2 text-text-primary focus-visible:border-b-2 focus-visible:pb-2',
};
