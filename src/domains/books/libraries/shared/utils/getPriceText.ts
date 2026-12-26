import type { PriceTextParams } from '@/domains/books/libraries/shared/types/priceText';

export const getPriceText = ({ price }: PriceTextParams) =>
  `${price.toLocaleString('ko-KR')}원`;
