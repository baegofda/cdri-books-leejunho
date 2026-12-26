import { type MouseEvent, useCallback, useState } from 'react';

import { NoData } from '@/core/components/NoData';
import { PageTitle } from '@/core/components/PageTitle';
import { SearchCountText } from '@/core/components/SearchCountText';
import { FAVORITES_PAGE_SIZE } from '@/domains/books/libraries/favorites/constants/favoritesPage';
import useFavorites from '@/domains/books/libraries/favorites/hooks/useFavorites';
import useRemovalFocus from '@/domains/books/libraries/favorites/hooks/useRemovalFocus';
import type { FavoriteRemoval } from '@/domains/books/libraries/favorites/types/removalFocus';
import { BookList } from '@/domains/books/libraries/shared/components/BookList';
import {
  FavoriteButton,
  type FavoriteButtonRenderParams,
} from '@/domains/books/libraries/shared/components/FavoriteButton';
import useInfiniteScroll from '@/domains/books/libraries/shared/hooks/useInfiniteScroll';
import { deleteFavorite } from '@/domains/books/libraries/shared/utils/updateFavorites';

const FavoritesContainer = () => {
  const favorites = useFavorites();
  const [visibleCount, setVisibleCount] = useState(FAVORITES_PAGE_SIZE);
  const [lastRemoval, setLastRemoval] = useState<FavoriteRemoval>();
  const { listRef, countRef, onRemovalFocusRequest } = useRemovalFocus({
    favorites,
  });
  const favoriteCount = favorites.length;
  const visibleFavorites = favorites.slice(0, visibleCount);

  const onNextPageShow = () =>
    setVisibleCount(visibleCount + FAVORITES_PAGE_SIZE);

  const { endRef } = useInfiniteScroll({
    itemCount: visibleFavorites.length,
    canLoadMore: favoriteCount > visibleCount,
    onLoadMore: onNextPageShow,
  });

  const renderFavoriteButton = useCallback(
    ({ book, size }: FavoriteButtonRenderParams) => {
      const handleFavoriteClick = (event: MouseEvent<HTMLButtonElement>) => {
        const isRepeatedClick = event.detail > 1;

        if (isRepeatedClick) return;

        onRemovalFocusRequest(event);
        setLastRemoval((prev) => ({
          title: book.title,
          order: (prev?.order ?? 0) + 1,
        }));
        deleteFavorite({ book });
      };

      return (
        <FavoriteButton
          size={size}
          title={book.title}
          isFavorite
          onClick={handleFavoriteClick}
        />
      );
    },
    [onRemovalFocusRequest],
  );

  return (
    <>
      <div className='py-1'>
        <PageTitle>내가 찜한 책</PageTitle>
      </div>
      <div className='pt-3'>
        <SearchCountText count={favoriteCount} label='찜한 책' ref={countRef} />
      </div>
      <p className='sr-only' role='status'>
        {lastRemoval && (
          <span key={lastRemoval.order}>
            찜을 해제했습니다. {lastRemoval.title}
          </span>
        )}
      </p>
      {favoriteCount > 0 ? (
        <div className='pt-9'>
          <BookList
            books={visibleFavorites}
            listRef={listRef}
            renderFavoriteButton={renderFavoriteButton}
          >
            <div ref={endRef} />
          </BookList>
        </div>
      ) : (
        <div className='flex justify-center pt-30'>
          <NoData message='찜한 책이 없습니다.' />
        </div>
      )}
    </>
  );
};

export default FavoritesContainer;
