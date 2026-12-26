import type { BookSearchCondition } from '@/domains/books/api/types';

export interface DetailSearchPopupProps {
  defaultCondition: BookSearchCondition;
  onClose: () => void;
  onSearchSubmit: (condition: BookSearchCondition) => void;
}
