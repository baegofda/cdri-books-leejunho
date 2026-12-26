import axios, { type InternalAxiosRequestConfig } from 'axios';

import {
  API_BASE_URLS,
  API_TIMEOUT_MS,
  BASE_URL_VARIANTS,
} from '@/core/api/constants';
import type { CreateInstanceParams } from '@/core/api/types/config';

const setAuthorizationOnRequest = ({ headers }: InternalAxiosRequestConfig) => {
  headers.Authorization = `KakaoAK ${import.meta.env.VITE_KAKAO_REST_API_KEY}`;
};

const createInstance = ({ variants }: CreateInstanceParams) => {
  const instance = axios.create({
    baseURL: API_BASE_URLS[variants],
    timeout: API_TIMEOUT_MS,
  });
  const { interceptors } = instance;

  interceptors.request.use((request) => {
    setAuthorizationOnRequest(request);

    return request;
  });

  interceptors.response.use(
    (response) => response,
    (error: unknown) => Promise.reject(error),
  );

  return instance;
};

export const instance = createInstance({ variants: BASE_URL_VARIANTS.KAKAO });
