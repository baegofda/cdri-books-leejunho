import { getButtonClassName } from '@/core/components/Button';
import { BUTTON_SIZES, BUTTON_VARIANTS } from '@/core/constants/button';
import type { PurchaseLinkProps } from '@/domains/books/libraries/shared/components/BookListItem/types';

const PurchaseLink = ({ url, titleId, isFullWidth }: PurchaseLinkProps) => {
  return (
    <a
      className={getButtonClassName({
        variant: BUTTON_VARIANTS.PRIMARY,
        size: BUTTON_SIZES.H_48,
        isFullWidth,
      })}
      aria-describedby={titleId}
      href={url}
      rel='noopener noreferrer'
      target='_blank'
    >
      구매하기
    </a>
  );
};

export default PurchaseLink;
