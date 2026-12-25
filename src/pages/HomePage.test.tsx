import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import HomePage from '@/pages/HomePage';

describe('HomePage', () => {
  it('제목을 렌더한다', () => {
    render(<HomePage />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Home' }),
    ).toBeInTheDocument();
  });
});
