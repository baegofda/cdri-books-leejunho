import type { DecodedTextParams } from '@/domains/books/libraries/shared/types/decodedText';

export const getDecodedText = ({ text }: DecodedTextParams) =>
  new DOMParser().parseFromString(text.replaceAll('<', '&lt;'), 'text/html')
    .body.textContent;
