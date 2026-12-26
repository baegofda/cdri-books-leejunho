import { instance } from '@/core/api/config';
import { API_URL } from '@/core/api/urls';
import { SEARCH_PAGE, SEARCH_SORTS } from '@/domains/books/api/constants';
import type {
  BookSearchResponse,
  GetBooksParams,
} from '@/domains/books/api/types';

export const getBooks = async ({
  query,
  target,
  page,
  signal,
}: GetBooksParams) => {
  const { data } = await instance.get<BookSearchResponse>(
    API_URL.BOOKS.SEARCH(),
    {
      params: {
        query,
        target,
        page,
        size: SEARCH_PAGE.SIZE,
        sort: SEARCH_SORTS.ACCURACY,
      },
      signal,
    },
  );

  return data;
};
