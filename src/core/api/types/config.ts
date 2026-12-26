import type { BASE_URL_VARIANTS } from '@/core/api/constants';

export type BaseUrlVariantsTypes =
  (typeof BASE_URL_VARIANTS)[keyof typeof BASE_URL_VARIANTS];
