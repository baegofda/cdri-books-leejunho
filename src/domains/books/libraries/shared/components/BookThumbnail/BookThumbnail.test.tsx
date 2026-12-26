import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import BookThumbnail from '@/domains/books/libraries/shared/components/BookThumbnail/BookThumbnail';
import { BOOK_THUMBNAIL_SIZES } from '@/domains/books/libraries/shared/components/BookThumbnail/constants';

const TITLE = '노르웨이의 숲';
const BROKEN_THUMBNAIL = 'https://search1.kakaocdn.net/thumb/broken.jpg';
const NEXT_THUMBNAIL = 'https://search1.kakaocdn.net/thumb/next.jpg';

describe('BookThumbnail', () => {
  it('이미지를 받지 못하면 표지가 없는 책과 같은 대체 영역을 보여 줍니다', () => {
    const { container: emptyContainer } = render(
      <BookThumbnail
        size={BOOK_THUMBNAIL_SIZES.SMALL}
        thumbnail=''
        title={TITLE}
      />,
    );
    const { container } = render(
      <BookThumbnail
        size={BOOK_THUMBNAIL_SIZES.SMALL}
        thumbnail={BROKEN_THUMBNAIL}
        title={TITLE}
      />,
    );

    fireEvent.error(screen.getByRole('img', { name: TITLE }));

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(container.innerHTML).toBe(emptyContainer.innerHTML);
  });

  it('받지 못한 뒤 이미지 주소가 바뀌면 새 주소를 다시 시도합니다', () => {
    const { rerender } = render(
      <BookThumbnail
        size={BOOK_THUMBNAIL_SIZES.SMALL}
        thumbnail={BROKEN_THUMBNAIL}
        title={TITLE}
      />,
    );
    fireEvent.error(screen.getByRole('img', { name: TITLE }));

    rerender(
      <BookThumbnail
        size={BOOK_THUMBNAIL_SIZES.SMALL}
        thumbnail={NEXT_THUMBNAIL}
        title={TITLE}
      />,
    );

    expect(screen.getByRole('img', { name: TITLE })).toHaveAttribute(
      'src',
      NEXT_THUMBNAIL,
    );
  });
});
