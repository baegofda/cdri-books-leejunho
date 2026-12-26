import { act, fireEvent, screen } from '@testing-library/react';

import { KEYBOARD_KEYS } from '@/core/constants/keyboardKeys';
import { STORAGE_KEYS } from '@/core/constants/storageKeys';
import { createBook } from '@/core/mocks/kakaoAdapter';
import type {
  FavoriteButtonParams,
  NumberedBooksParams,
  StoredFavoritesParams,
} from '@/core/mocks/types/favorites';

export const createNumberedBooks = ({
  count,
  overrides,
}: NumberedBooksParams) =>
  Array.from({ length: count }, (_, index) =>
    createBook({
      title: `책 ${index + 1}`,
      isbn: `isbn-${index + 1}`,
      ...overrides,
    }),
  );

export const setStoredFavorites = ({ favorites }: StoredFavoritesParams) =>
  localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favorites));

export const getStoredFavorites = (): unknown =>
  JSON.parse(localStorage.getItem(STORAGE_KEYS.FAVORITES) ?? 'null');

export const setFavoritesInOtherTab = ({ favorites }: StoredFavoritesParams) =>
  act(() => {
    setStoredFavorites({ favorites });
    window.dispatchEvent(
      new StorageEvent('storage', { key: STORAGE_KEYS.FAVORITES }),
    );
  });

export const getFavoriteButton = ({ title }: FavoriteButtonParams) =>
  screen.getByRole('button', { name: `${title} 찜하기` });

export const holdEnter = () => {
  const button = document.activeElement;

  if (!(button instanceof HTMLButtonElement)) return;

  const isAllowed = fireEvent.keyDown(button, {
    key: KEYBOARD_KEYS.ENTER,
    repeat: true,
  });

  if (isAllowed) fireEvent.click(button);
};
