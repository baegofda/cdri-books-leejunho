import type { BaseUrlVariantsTypes } from '@/core/api/types/config';

export const BASE_URL_VARIANTS = {
  KAKAO: 'kakao',
} as const;

export const API_BASE_URLS: Record<BaseUrlVariantsTypes, string> = {
  [BASE_URL_VARIANTS.KAKAO]: 'https://dapi.kakao.com',
};

export const API_TIMEOUT_MS = 10 * 1000;
