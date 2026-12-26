import { beforeEach, describe, expect, it } from 'vitest';

import {
  createSearchResponse,
  getRequestedUrls,
  resolveWith,
  stubKakaoAdapter,
} from '@/core/mocks/kakaoAdapter';
import { SEARCH_TARGETS } from '@/domains/books/api/constants';
import { getBooks } from '@/domains/books/api/requests';

describe('getBooks', () => {
  let adapter: ReturnType<typeof stubKakaoAdapter>;

  beforeEach(() => {
    adapter = stubKakaoAdapter(resolveWith(createSearchResponse()));
  });

  it('전체 검색은 target 없이 요청합니다', async () => {
    await getBooks({ query: '하루키', page: 1 });

    const [url] = getRequestedUrls(adapter);

    expect(`${url.origin}${url.pathname}`).toBe(
      'https://dapi.kakao.com/v3/search/book',
    );
    expect(Object.fromEntries(url.searchParams)).toEqual({
      query: '하루키',
      page: '1',
      size: '10',
      sort: 'accuracy',
    });
  });

  it.each(Object.values(SEARCH_TARGETS))(
    '상세 검색은 target=%s를 보냅니다',
    async (target) => {
      await getBooks({ query: '하루키', target, page: 3 });

      const [url] = getRequestedUrls(adapter);

      expect(url.searchParams.get('target')).toBe(target);
      expect(url.searchParams.get('page')).toBe('3');
    },
  );

  it('REST API 키를 Authorization 헤더로 보냅니다', async () => {
    await getBooks({ query: '하루키', page: 1 });

    const [[config]] = adapter.mock.calls;

    expect(config.headers.Authorization).toBe('KakaoAK test-rest-api-key');
  });

  it('응답 본문을 돌려줍니다', async () => {
    await expect(getBooks({ query: '하루키', page: 1 })).resolves.toEqual(
      createSearchResponse(),
    );
  });
});
