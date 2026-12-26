import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { ICON_BUTTON_SIZES } from '@/core/components/IconButton/constants';
import IconButton from '@/core/components/IconButton/IconButton';

describe('IconButton', () => {
  it('접근 가능한 이름을 갖고 키보드로 누를 수 있다', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <IconButton
        aria-label='상세 검색 닫기'
        icon={<img alt='' src='x.svg' />}
        iconSize={ICON_BUTTON_SIZES.MEDIUM}
        onClick={onClick}
      />,
    );

    await user.tab();
    expect(
      screen.getByRole('button', { name: '상세 검색 닫기' }),
    ).toHaveFocus();
    await user.keyboard('{Enter}');
    await user.keyboard(' ');

    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it('ref로 버튼에 포커스를 옮길 수 있다', () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <IconButton
        aria-label='상세 검색 닫기'
        icon={<img alt='' src='x.svg' />}
        iconSize={ICON_BUTTON_SIZES.MEDIUM}
        ref={ref}
      />,
    );

    ref.current?.focus();

    expect(
      screen.getByRole('button', { name: '상세 검색 닫기' }),
    ).toHaveFocus();
  });
});
