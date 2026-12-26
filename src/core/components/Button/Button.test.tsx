import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import Button from '@/core/components/Button/Button';
import { BUTTON_SIZES, BUTTON_VARIANTS } from '@/core/constants/button';

describe('Button', () => {
  it('글자를 이름으로 갖고 Enter와 Space로 누를 수 있다', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button
        icon={<img alt='' src='caret.svg' />}
        label='상세보기'
        size={BUTTON_SIZES.H_48}
        variant={BUTTON_VARIANTS.SUBTLE}
        onClick={onClick}
      />,
    );

    await user.tab();
    expect(screen.getByRole('button', { name: '상세보기' })).toHaveFocus();
    await user.keyboard('{Enter}');
    await user.keyboard(' ');

    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it('비활성이면 누를 수 없다', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button
        label='검색하기'
        size={BUTTON_SIZES.H_36}
        variant={BUTTON_VARIANTS.PRIMARY}
        disabled
        onClick={onClick}
      />,
    );

    await user.click(screen.getByRole('button', { name: '검색하기' }));

    expect(onClick).not.toHaveBeenCalled();
  });
});
