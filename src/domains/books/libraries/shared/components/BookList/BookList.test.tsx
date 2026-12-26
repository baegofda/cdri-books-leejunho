import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';

import { createBook } from '@/core/mocks/kakaoAdapter';
import BookList from '@/domains/books/libraries/shared/components/BookList/BookList';

it('목록 뒤에 책이 이어 붙어도 펼친 줄은 펼친 채로, 새 줄은 접힌 채로 둡니다', async () => {
  const user = userEvent.setup();
  const books = [createBook({ isbn: '1' }), createBook({ isbn: '2' })];
  const { rerender } = render(
    <BookList books={books} renderFavoriteButton={() => null} />,
  );
  const [firstButton] = screen.getAllByRole('button', { name: '상세보기' });
  await user.click(firstButton);

  rerender(
    <BookList
      books={[...books, createBook({ isbn: '3' })]}
      renderFavoriteButton={() => null}
    />,
  );

  const states = screen
    .getAllByRole('button', { name: '상세보기' })
    .map((button) => button.getAttribute('aria-expanded'));
  expect(states).toEqual(['true', 'false', 'false']);
});
