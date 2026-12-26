import { afterEach, describe, expect, it, vi } from 'vitest';

import { createStorageStore } from '@/core/utils/createStorageStore';

const KEY = 'test-key';

const createNumberStore = () =>
  createStorageStore<number[]>({
    key: KEY,
    emptyValue: [],
    isValid: (value): value is number[] =>
      Array.isArray(value) && value.every((item) => typeof item === 'number'),
  });

const failToSave = () =>
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('full', 'QuotaExceededError');
  });

describe('createStorageStore', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('값이 바뀌지 않았으면 같은 참조를 돌려줍니다', () => {
    const store = createNumberStore();
    expect(store.getSnapshot()).toBe(store.getSnapshot());

    store.save({ value: [1] });

    expect(store.getSnapshot()).toEqual([1]);
    expect(store.getSnapshot()).toBe(store.getSnapshot());
  });

  it('저장된 값이 바뀌지 않으면 다시 해석하지 않습니다', () => {
    localStorage.setItem(KEY, '[1]');
    const parse = vi.spyOn(JSON, 'parse');
    const store = createNumberStore();

    store.getSnapshot();
    store.getSnapshot();
    expect(parse).toHaveBeenCalledTimes(1);

    localStorage.setItem(KEY, '[2]');
    expect(store.getSnapshot()).toEqual([2]);
    store.getSnapshot();
    expect(parse).toHaveBeenCalledTimes(2);
  });

  it('구독자가 여럿이어도 storage 이벤트는 한 번만 등록하고 같은 참조를 줍니다', () => {
    const addListener = vi.spyOn(window, 'addEventListener');
    const removeListener = vi.spyOn(window, 'removeEventListener');
    const store = createNumberStore();
    const snapshots: number[][] = [];
    const unsubscribes = [1, 2].map(() =>
      store.subscribe(() => snapshots.push(store.getSnapshot())),
    );
    expect(addListener).toHaveBeenCalledTimes(1);

    localStorage.setItem(KEY, '[1]');
    window.dispatchEvent(new StorageEvent('storage', { key: KEY }));
    expect(snapshots).toEqual([[1], [1]]);
    expect(snapshots[0]).toBe(snapshots[1]);

    unsubscribes[0]();
    expect(removeListener).not.toHaveBeenCalled();
    unsubscribes[1]();
    expect(removeListener).toHaveBeenCalledTimes(1);
  });

  it.each(['[1', '{}', '123', 'null', '[1,"둘"]'])(
    '저장된 값이 %s이면 빈 값으로 봅니다',
    (storedText) => {
      localStorage.setItem(KEY, storedText);

      expect(createNumberStore().getSnapshot()).toEqual([]);
    },
  );

  it('저장하면 구독한 쪽에 알리고, 구독을 끊으면 알리지 않습니다', () => {
    const store = createNumberStore();
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);

    store.save({ value: [1] });
    expect(listener).toHaveBeenCalledTimes(1);

    unsubscribe();
    store.save({ value: [2] });
    window.dispatchEvent(new StorageEvent('storage', { key: KEY }));
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('저장에 실패하면 메모리의 값을 보여 주고, 새로 만들면 저장된 값을 읽습니다', () => {
    const store = createNumberStore();
    store.save({ value: [1] });
    failToSave();

    store.save({ value: [2, 1] });

    expect(store.getSnapshot()).toEqual([2, 1]);
    expect(createNumberStore().getSnapshot()).toEqual([1]);
  });

  it('저장에 실패한 동안 다른 탭의 변경이 들어오면 저장된 값으로 바꿉니다', () => {
    const store = createNumberStore();
    store.save({ value: [1] });
    const listener = vi.fn();
    store.subscribe(listener);
    failToSave();
    store.save({ value: [2, 1] });
    listener.mockClear();

    window.dispatchEvent(new StorageEvent('storage', { key: 'other-key' }));
    expect(listener).not.toHaveBeenCalled();
    expect(store.getSnapshot()).toEqual([2, 1]);

    window.dispatchEvent(new StorageEvent('storage', { key: KEY }));
    expect(listener).toHaveBeenCalledTimes(1);
    expect(store.getSnapshot()).toEqual([1]);
  });
});
