import {
  type ChangeEvent,
  type KeyboardEvent,
  type SubmitEvent,
  useRef,
  useState,
} from 'react';

import { Button } from '@/core/components/Button';
import { ICON_BUTTON_SIZES, IconButton } from '@/core/components/IconButton';
import { Select } from '@/core/components/Select';
import { TEXT_INPUT_VARIANTS, TextInput } from '@/core/components/TextInput';
import { BUTTON_SIZES, BUTTON_VARIANTS } from '@/core/constants/button';
import { KEYBOARD_KEYS } from '@/core/constants/keyboardKeys';
import { SEARCH_TARGETS } from '@/domains/books/api/constants';
import { SEARCH_TARGET_LABELS } from '@/domains/books/libraries/search/components/DetailSearchPopup/constants';
import type { DetailSearchPopupProps } from '@/domains/books/libraries/search/components/DetailSearchPopup/types';
import useInitialFocusEffect from '@/domains/books/libraries/search/hooks/effects/useInitialFocusEffect';
import { getNextTabStop } from '@/domains/books/libraries/search/utils/getNextTabStop';
import { getSearchTarget } from '@/domains/books/libraries/search/utils/getSearchTarget';

const DetailSearchPopup = ({
  defaultCondition,
  onClose,
  onSearchSubmit,
}: DetailSearchPopupProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(defaultCondition.query);
  const [target, setTarget] = useState(
    defaultCondition.target ?? SEARCH_TARGETS.TITLE,
  );

  useInitialFocusEffect({ elementRef: inputRef });

  const onTargetChange = (nextValue: string) => {
    setTarget(
      (prevTarget) => getSearchTarget({ value: nextValue }) ?? prevTarget,
    );
  };

  const onInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    setValue(event.target.value);
  };

  const onFormSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = value.trim();

    if (query === '') {
      inputRef.current?.focus();

      return;
    }

    onSearchSubmit({ query, target });
  };

  const handlePopupKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const { isComposing } = event.nativeEvent;
    const hasModifier = event.metaKey || event.altKey || event.ctrlKey;

    if (isComposing || hasModifier) return;

    if (event.key === KEYBOARD_KEYS.ESCAPE) {
      event.preventDefault();
      onClose();
    }

    if (event.key === KEYBOARD_KEYS.TAB) {
      event.preventDefault();
      getNextTabStop({
        container: event.currentTarget,
        isBackward: event.shiftKey,
      })?.focus();
    }
  };

  return (
    <div role='presentation' onKeyDown={handlePopupKeyDown}>
      <div
        aria-label='상세 검색'
        className='absolute top-full left-1/2 z-10 mt-2.25 ml-0.5 w-90 -translate-x-1/2 rounded-lg bg-palette-white px-6 py-9 shadow-[0_4px_14px_6px_#97979726] outline-none'
        role='dialog'
        tabIndex={-1}
      >
        <div className='absolute top-2 right-2'>
          <IconButton
            icon={
              <img alt='' height={20} src='/images/icon_x.svg' width={20} />
            }
            aria-label='상세 검색 닫기'
            iconSize={ICON_BUTTON_SIZES.MEDIUM}
            onClick={onClose}
          />
        </div>
        <form className='flex flex-col gap-4' onSubmit={onFormSubmit}>
          <fieldset className='flex gap-1'>
            <legend className='sr-only'>검색 조건과 검색어</legend>
            <Select
              aria-label='검색 조건'
              value={target}
              onChange={onTargetChange}
            >
              <Select.Trigger label={SEARCH_TARGET_LABELS[target]} />
              <Select.List>
                {Object.values(SEARCH_TARGETS).map((searchTarget) => (
                  <Select.Option
                    key={searchTarget}
                    label={SEARCH_TARGET_LABELS[searchTarget]}
                    value={searchTarget}
                  />
                ))}
              </Select.List>
            </Select>
            <TextInput
              aria-label='상세 검색어'
              placeholder='검색어 입력'
              ref={inputRef}
              value={value}
              variant={TEXT_INPUT_VARIANTS.UNDERLINE}
              onChange={onInputChange}
            />
          </fieldset>
          <Button
            label='검색하기'
            size={BUTTON_SIZES.H_36}
            type='submit'
            variant={BUTTON_VARIANTS.PRIMARY}
            isFullWidth
          />
        </form>
      </div>
    </div>
  );
};

export default DetailSearchPopup;
