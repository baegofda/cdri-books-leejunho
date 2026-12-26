import { afterEach, describe, expect, it, vi } from 'vitest';

import { storage } from '@/core/utils/localStorage';

const KEY = 'test-key';

const throwStorageError = () => {
  throw new DOMException('blocked', 'QuotaExceededError');
};

describe('storage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    ['글자', '하루키'],
    ['[로 시작하는 글자', '[개정판] 요리'],
    ['{로 시작하는 글자', '{요리} 책'],
    ['숫자로만 된 글자', '1984'],
    ['숫자', 1984],
    ['배열', ['첫째', '둘째']],
    ['객체', { title: '책' }],
  ])('%s를 저장한 그대로 읽습니다', (_, value) => {
    storage.set({ key: KEY, value });

    expect(storage.get({ key: KEY })).toEqual(value);
  });

  it('값이 없거나 JSON이 아니면 null을 돌려줍니다', () => {
    expect(storage.get({ key: KEY })).toBeNull();

    localStorage.setItem(KEY, '[개정판] 요리');

    expect(storage.get({ key: KEY })).toBeNull();
  });

  it('저장된 원문을 돌려주고 값이 없으면 null을 돌려줍니다', () => {
    expect(storage.getText({ key: KEY })).toBeNull();

    storage.set({ key: KEY, value: ['첫째'] });

    expect(storage.getText({ key: KEY })).toBe('["첫째"]');
  });

  it('값이 있는지 알려 주고 지웁니다', () => {
    expect(storage.has({ key: KEY })).toBe(false);

    storage.set({ key: KEY, value: '' });
    expect(storage.has({ key: KEY })).toBe(true);

    storage.remove({ key: KEY });
    expect(storage.has({ key: KEY })).toBe(false);
  });

  it('저장에 실패해도 예외를 던지지 않고 이전 값을 둡니다', () => {
    storage.set({ key: KEY, value: '이전' });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(
      throwStorageError,
    );

    expect(() => storage.set({ key: KEY, value: '다음' })).not.toThrow();
    expect(storage.get({ key: KEY })).toBe('이전');
  });

  it('localStorage에 접근할 수 없어도 예외를 던지지 않습니다', () => {
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(
      throwStorageError,
    );

    expect(storage.get({ key: KEY })).toBeNull();
    expect(storage.getText({ key: KEY })).toBeNull();
    expect(storage.has({ key: KEY })).toBe(false);
    expect(() => storage.set({ key: KEY, value: 1 })).not.toThrow();
    expect(() => storage.remove({ key: KEY })).not.toThrow();
  });
});
