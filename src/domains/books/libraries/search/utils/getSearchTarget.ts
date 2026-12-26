import { SEARCH_TARGETS } from '@/domains/books/api/constants';
import type { SearchTargetSource } from '@/domains/books/libraries/search/types/searchCondition';

export const getSearchTarget = ({ value }: SearchTargetSource) =>
  Object.values(SEARCH_TARGETS).find((searchTarget) => searchTarget === value);
