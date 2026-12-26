import clsx from 'clsx';

import {
  TEXT_INPUT_STYLES,
  TEXT_INPUT_VARIANTS,
  TEXT_INPUT_WRAPPER_STYLES,
} from '@/core/components/TextInput/constants';
import type { TextInputProps } from '@/core/components/TextInput/types';

const TextInput = ({ variant, disabled, ...inputProps }: TextInputProps) => {
  return (
    <label
      className={clsx(
        'flex',
        TEXT_INPUT_WRAPPER_STYLES[variant],
        disabled ? 'cursor-not-allowed opacity-40' : 'cursor-text',
      )}
    >
      {variant === TEXT_INPUT_VARIANTS.SEARCH && (
        <img alt='' height={30} src='/images/icon_search.svg' width={30} />
      )}
      <input
        className={clsx(
          'w-full min-w-0 outline-none placeholder:text-text-subtitle disabled:cursor-not-allowed',
          TEXT_INPUT_STYLES[variant],
        )}
        disabled={disabled}
        type='text'
        {...inputProps}
      />
    </label>
  );
};

export default TextInput;
