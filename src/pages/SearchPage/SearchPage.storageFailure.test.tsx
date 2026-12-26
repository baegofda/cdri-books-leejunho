import { screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  createSearchResponse,
  resolveWith,
  stubKakaoAdapter,
} from '@/core/mocks/kakaoAdapter';
import { renderRoutes } from '@/core/mocks/renderRoutes';
import {
  getHistories,
  getInput,
  getStoredHistories,
  search,
  setStoredHistories,
} from '@/core/mocks/searchHistory';

describe('검색기록을 저장하지 못할 때', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('추가하거나 지운 기록을 화면에는 보여 주고 저장된 값은 그대로 둡니다', async () => {
    stubKakaoAdapter(resolveWith(createSearchResponse()));
    setStoredHistories({ histories: ['둘째', '첫째'] });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    renderRoutes({ initialEntries: ['/search'] });

    const user = await search({ query: '셋째' });
    await user.click(getInput());
    expect(getHistories()).toEqual(['셋째', '둘째', '첫째']);

    await user.click(
      screen.getByRole('button', { name: '둘째 검색기록 삭제' }),
    );
    expect(getHistories()).toEqual(['셋째', '첫째']);
    expect(getStoredHistories()).toEqual(['둘째', '첫째']);
  });
});
