import type { Book } from '@/domains/books/api/types';

export const getBookPrice = ({
  price,
  sale_price: salePrice,
}: Pick<Book, 'price' | 'sale_price'>) => {
  const hasDiscount = salePrice > 0 && salePrice < price;

  return {
    originalPrice: price,
    discountPrice: hasDiscount ? salePrice : undefined,
  };
};
