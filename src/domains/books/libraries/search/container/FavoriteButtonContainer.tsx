import useFavorite from '@/domains/books/libraries/search/hooks/useFavorite';
import {
  FavoriteButton,
  type FavoriteButtonRenderParams,
} from '@/domains/books/libraries/shared/components/FavoriteButton';

const FavoriteButtonContainer = ({
  book,
  size,
}: FavoriteButtonRenderParams) => {
  const { isFavorite, toggleFavorite } = useFavorite({ book });

  return (
    <FavoriteButton
      isFavorite={isFavorite}
      size={size}
      title={book.title}
      onClick={toggleFavorite}
    />
  );
};

export default FavoriteButtonContainer;
