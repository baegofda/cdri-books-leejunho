import type { BookListProps } from '@/domains/books/libraries/shared/components/BookList/types';
import { BookListItem } from '@/domains/books/libraries/shared/components/BookListItem';
import { getBookKey } from '@/domains/books/libraries/shared/utils/getBookKey';

const BookList = ({
  books,
  listRef,
  renderFavoriteButton,
  children,
}: BookListProps) => {
  return (
    <section>
      <h2 className='sr-only'>책 목록</h2>
      <ul className='w-240' ref={listRef}>
        {books.map((book) => {
          return (
            <BookListItem
              book={book}
              key={getBookKey(book)}
              renderFavoriteButton={renderFavoriteButton}
            />
          );
        })}
      </ul>
      {children}
    </section>
  );
};

export default BookList;
