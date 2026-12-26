import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';

import SearchCountText from '@/components/common/SearchCountText/SearchCountText';

describe('SearchCountText', () => {
  it('건수에 천 단위 쉼표를 넣고 ref로 포커스를 받을 수 있다', () => {
    const ref = createRef<HTMLParagraphElement>();
    render(<SearchCountText count={1234} label='도서 검색 결과' ref={ref} />);

    const text = screen.getByRole('paragraph');
    ref.current?.focus();

    expect(text).toHaveTextContent('도서 검색 결과 총 1,234건');
    expect(text).toHaveFocus();
  });
});
