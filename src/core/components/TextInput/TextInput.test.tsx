import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { TEXT_INPUT_VARIANTS } from '@/core/components/TextInput/constants';
import TextInput from '@/core/components/TextInput/TextInput';

describe('TextInput', () => {
  it.each(Object.values(TEXT_INPUT_VARIANTS))(
    '%s 입력창은 이름을 갖고 키보드로 입력할 수 있다',
    async (variant) => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(
        <TextInput
          aria-label='도서 검색어'
          value=''
          variant={variant}
          onChange={onChange}
        />,
      );

      await user.tab();
      expect(
        screen.getByRole('textbox', { name: '도서 검색어' }),
      ).toHaveFocus();
      await user.keyboard('a');

      expect(onChange).toHaveBeenCalledOnce();
    },
  );
});
