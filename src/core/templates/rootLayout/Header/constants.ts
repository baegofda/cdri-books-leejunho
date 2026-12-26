import { ROUTE_PATHS } from '@/core/constants/routePaths';

export const HEADER_MENUS = [
  { path: ROUTE_PATHS.SEARCH, label: '도서 검색' },
  { path: ROUTE_PATHS.FAVORITES, label: '내가 찜한 책' },
] as const;
