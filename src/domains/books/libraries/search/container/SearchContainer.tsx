import { useCallback, useId } from 'react';
import { useLocation, useSearchParams } from 'react-router';

import { ErrorState } from '@/core/components/ErrorState';
import { NoData } from '@/core/components/NoData';
import { PageTitle } from '@/core/components/PageTitle';
import { SearchCountText } from '@/core/components/SearchCountText';
import { Spinner } from '@/core/components/Spinner';
import { useBookSearchQuery } from '@/domains/books/api/queries';
import type { BookSearchCondition } from '@/domains/books/api/types';
import { SearchBox } from '@/domains/books/libraries/search/components/SearchBox';
import { SEARCH_PARAMS } from '@/domains/books/libraries/search/constants/searchParams';
import { SEARCH_STATUS } from '@/domains/books/libraries/search/constants/searchStatus';
import FavoriteButtonContainer from '@/domains/books/libraries/search/container/FavoriteButtonContainer';
import useNextPageFocus from '@/domains/books/libraries/search/hooks/useNextPageFocus';
import useSearchFocus from '@/domains/books/libraries/search/hooks/useSearchFocus';
import useSearchHistory from '@/domains/books/libraries/search/hooks/useSearchHistory';
import { getSearchCondition } from '@/domains/books/libraries/search/utils/getSearchCondition';
import { getSearchStatus } from '@/domains/books/libraries/search/utils/getSearchStatus';
import { BookList } from '@/domains/books/libraries/shared/components/BookList';
import type { FavoriteButtonRenderParams } from '@/domains/books/libraries/shared/components/FavoriteButton';
import useInfiniteScroll from '@/domains/books/libraries/shared/hooks/useInfiniteScroll';

const SearchContainer = () => {
  const resultHeadingId = useId();
  const { key: locationKey } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { searchHistories, addSearchHistory, deleteSearchHistory } =
    useSearchHistory();
  const condition = getSearchCondition({ searchParams });
  const {
    data,
    isError,
    isFetching,
    isFetchNextPageError,
    hasNextPage,
    errorUpdateCount,
    fetchNextPage,
    refetch,
  } = useBookSearchQuery(condition);
  const books = data?.pages.flatMap(({ documents }) => documents);
  const firstPage = data?.pages[0];
  const bookCount = books?.length ?? 0;
  const totalCount = firstPage?.meta.total_count ?? 0;
  const status = getSearchStatus({
    query: condition.query,
    bookCount: books?.length,
    isError,
  });
  const { resultRef, countRef, messageRef, onSearchFocusRequest } =
    useSearchFocus({
      locationKey,
      status,
      errorCount: errorUpdateCount,
    });

  const { listRef, retryButtonRef, onNextPageFocusRequest } = useNextPageFocus({
    locationKey,
    bookCount,
    errorCount: errorUpdateCount,
  });

  const onNextPageLoad = () => fetchNextPage({ cancelRefetch: false });

  const { endRef } = useInfiniteScroll({
    itemCount: bookCount,
    canLoadMore: hasNextPage && !isFetching && !isFetchNextPageError,
    onLoadMore: onNextPageLoad,
  });

  const handleConditionSubmit = ({ query, target }: BookSearchCondition) => {
    const nextParams = new URLSearchParams({
      [SEARCH_PARAMS.QUERY]: query,
      ...(target && { [SEARCH_PARAMS.TARGET]: target }),
    });
    const isSameAddress = nextParams.toString() === searchParams.toString();
    const isSameCondition =
      condition.query === query && condition.target === target;

    onSearchFocusRequest({ isNavigating: true });
    setSearchParams(nextParams, { replace: isSameAddress });

    if (isSameCondition && status === SEARCH_STATUS.FAIL) {
      refetch();
    }
  };

  const handleSearchSubmit = (query: string) => {
    addSearchHistory({ query });
    handleConditionSubmit({ query });
  };

  const onSearchHistoryDelete = (query: string) =>
    deleteSearchHistory({ query });

  const handleRetryClick = () => {
    onSearchFocusRequest({ isNavigating: false });
    refetch();
  };

  const handleNextPageRetryClick = () => {
    onNextPageFocusRequest();
    onNextPageLoad();
  };

  const renderFavoriteButton = useCallback(
    ({ book, size }: FavoriteButtonRenderParams) => (
      <FavoriteButtonContainer book={book} size={size} />
    ),
    [],
  );

  const shouldShowNextPageLoading = isFetching && hasNextPage;
  const shouldShowNextPageError = isFetchNextPageError && !isFetching;
  const shouldShowCount =
    status !== SEARCH_STATUS.LOADING && status !== SEARCH_STATUS.FAIL;
  const shouldShowNoData =
    status === SEARCH_STATUS.IDLE || status === SEARCH_STATUS.EMPTY;

  return (
    <>
      <PageTitle>도서 검색</PageTitle>
      <section className='pt-7'>
        <h2 className='sr-only'>검색어 입력</h2>
        <SearchBox
          condition={condition}
          key={locationKey}
          searchHistories={searchHistories}
          onDetailSearchSubmit={handleConditionSubmit}
          onSearchHistoryDelete={onSearchHistoryDelete}
          onSearchSubmit={handleSearchSubmit}
        />
      </section>
      <div className='pt-6.25'>
        <section
          aria-labelledby={resultHeadingId}
          className='outline-none'
          ref={resultRef}
          tabIndex={-1}
        >
          <h2 className='sr-only' id={resultHeadingId}>
            검색 결과
          </h2>
          <div className='h-6'>
            {shouldShowCount && (
              <SearchCountText
                count={totalCount}
                label='도서 검색 결과'
                ref={countRef}
              />
            )}
          </div>
          {status === SEARCH_STATUS.SUCCESS && books && (
            <div className='pt-9'>
              <BookList
                books={books}
                key={locationKey}
                listRef={listRef}
                renderFavoriteButton={renderFavoriteButton}
              >
                <div ref={endRef}>
                  {shouldShowNextPageLoading && (
                    <div className='flex justify-center py-7.5'>
                      <Spinner message='다음 결과를 불러오는 중입니다.' />
                    </div>
                  )}
                  {shouldShowNextPageError && (
                    <div className='flex justify-center pt-10 pb-7.5'>
                      <ErrorState
                        message='다음 결과를 불러오지 못했습니다.'
                        messageRole='alert'
                        retryButtonRef={retryButtonRef}
                        onRetryClick={handleNextPageRetryClick}
                      />
                    </div>
                  )}
                </div>
              </BookList>
            </div>
          )}
          {shouldShowNoData && (
            <div className='flex justify-center pt-30'>
              <NoData message='검색된 결과가 없습니다.' />
            </div>
          )}
          {status === SEARCH_STATUS.LOADING && (
            <div className='flex justify-center pt-30'>
              <Spinner message='검색 중입니다.' />
            </div>
          )}
          {status === SEARCH_STATUS.FAIL && (
            <div className='flex justify-center pt-30'>
              <ErrorState
                message='검색 결과를 불러오지 못했습니다.'
                messageRef={messageRef}
                onRetryClick={handleRetryClick}
              />
            </div>
          )}
        </section>
      </div>
    </>
  );
};

export default SearchContainer;
