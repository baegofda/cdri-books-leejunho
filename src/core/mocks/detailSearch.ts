import { screen } from '@testing-library/react';

export const getDetailTrigger = () =>
  screen.getByRole('button', { name: '상세검색' });

export const getDetailPopup = () =>
  screen.getByRole('dialog', { name: '상세 검색' });

export const queryDetailPopup = () =>
  screen.queryByRole('dialog', { name: '상세 검색' });

export const getDetailInput = () =>
  screen.getByRole('textbox', { name: '상세 검색어' });

export const getTargetSelect = () =>
  screen.getByRole('combobox', { name: '검색 조건' });

export const getDetailSubmitButton = () =>
  screen.getByRole('button', { name: '검색하기' });

export const getDetailCloseButton = () =>
  screen.getByRole('button', { name: '상세 검색 닫기' });
