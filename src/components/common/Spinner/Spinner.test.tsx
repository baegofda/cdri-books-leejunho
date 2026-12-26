import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import Spinner from '@/components/common/Spinner/Spinner';

describe('Spinner', () => {
  it('상태 영역에 문구를 담는다', () => {
    render(<Spinner message='검색 중입니다.' />);

    expect(screen.getByRole('status')).toHaveTextContent('검색 중입니다.');
  });
});
