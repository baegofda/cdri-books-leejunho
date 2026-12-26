import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';

import ErrorState from '@/components/common/ErrorState/ErrorState';

describe('ErrorState', () => {
  it('ref로 문구에 포커스를 주고 키보드로 다시 시도한다', async () => {
    const user = userEvent.setup();
    const onRetryClick = vi.fn();
    const messageRef = createRef<HTMLParagraphElement>();
    render(
      <ErrorState
        message='검색 결과를 불러오지 못했습니다.'
        messageRef={messageRef}
        onRetryClick={onRetryClick}
      />,
    );

    messageRef.current?.focus();
    expect(screen.getByText('검색 결과를 불러오지 못했습니다.')).toHaveFocus();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();

    await user.tab();
    expect(screen.getByRole('button', { name: '다시 시도' })).toHaveFocus();
    await user.keyboard('{Enter}');

    expect(onRetryClick).toHaveBeenCalledOnce();
  });

  it('쓰는 쪽에서 문구를 알림으로 정할 수 있다', () => {
    render(
      <ErrorState
        message='다음 결과를 불러오지 못했습니다.'
        messageRole='alert'
        onRetryClick={vi.fn()}
      />,
    );

    expect(screen.getByRole('alert')).toHaveTextContent(
      '다음 결과를 불러오지 못했습니다.',
    );
  });
});
