import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { STORAGE_KEYS } from '@/core/constants/storageKeys';
import type {
  SearchParams,
  StoredHistoriesParams,
} from '@/core/mocks/types/searchHistory';

export const getInput = () =>
  screen.getByRole('combobox', { name: '도서 검색어' });

export const getHistoryList = () =>
  screen.getByRole('grid', { name: '검색기록' });

export const queryHistoryList = () =>
  screen.queryByRole('grid', { name: '검색기록' });

export const getHistories = () =>
  within(getHistoryList())
    .getAllByRole('row')
    .map(({ textContent }) => textContent);

export const setStoredHistories = ({ histories }: StoredHistoriesParams) =>
  localStorage.setItem(STORAGE_KEYS.SEARCH_HISTORY, JSON.stringify(histories));

export const getStoredHistories = (): unknown =>
  JSON.parse(localStorage.getItem(STORAGE_KEYS.SEARCH_HISTORY) ?? 'null');

export const search = async ({ query }: SearchParams) => {
  const user = userEvent.setup();
  await user.clear(getInput());
  await user.type(getInput(), `${query}{Enter}`);

  return user;
};
