import { describe, expect, it } from 'vitest';

import { getBookPrice } from '@/domains/books/libraries/shared/utils/getBookPrice';

describe('getBookPrice', () => {
  it.each([
    ['정가보다 싼 판매가', 13500, 13500],
    ['-1인 판매가', -1, undefined],
    ['0인 판매가', 0, undefined],
    ['정가와 같은 판매가', 15000, undefined],
    ['정가보다 비싼 판매가', 16000, undefined],
  ])('%s의 할인가를 판정합니다', (_, salePrice, discountPrice) => {
    expect(getBookPrice({ price: 15000, sale_price: salePrice })).toEqual({
      originalPrice: 15000,
      discountPrice,
    });
  });
});
