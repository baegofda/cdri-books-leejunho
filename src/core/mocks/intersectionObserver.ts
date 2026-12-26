import type {
  ListEndDistance,
  ListEndVisibility,
} from '@/core/mocks/types/intersectionObserver';

const observers = new Set<IntersectionObserverMock>();
const state = { distanceBelowViewport: Infinity };

export class IntersectionObserverMock implements IntersectionObserver {
  readonly root = null;
  readonly rootMargin: string;
  readonly scrollMargin = '0px';
  readonly thresholds = [0];
  private readonly targets = new Set<Element>();
  private readonly callback: IntersectionObserverCallback;

  constructor(
    callback: IntersectionObserverCallback,
    { rootMargin = '0px 0px 0px 0px' }: IntersectionObserverInit = {},
  ) {
    this.callback = callback;
    this.rootMargin = rootMargin;
    observers.add(this);
  }

  observe = (target: Element) => {
    this.targets.add(target);
    queueMicrotask(() => {
      if (this.targets.has(target)) this.notify();
    });
  };

  unobserve = (target: Element) => {
    this.targets.delete(target);
  };

  disconnect = () => {
    this.targets.clear();
    observers.delete(this);
  };

  takeRecords = () => [];

  notify = () => {
    const [, , bottomMargin] = this.rootMargin.split(' ');
    const isInRange =
      state.distanceBelowViewport <= Number.parseFloat(bottomMargin);
    const entries = [...this.targets].map((target) => {
      const rect = target.getBoundingClientRect();
      const isIntersecting = isInRange && target.isConnected;

      return {
        target,
        time: 0,
        boundingClientRect: rect,
        intersectionRect: rect,
        rootBounds: null,
        isIntersecting,
        intersectionRatio: Number(isIntersecting),
      };
    });

    if (entries.length > 0) this.callback(entries, this);
  };
}

export const setListEndDistance = ({
  distanceBelowViewport,
}: ListEndDistance) => {
  if (state.distanceBelowViewport === distanceBelowViewport) return;

  state.distanceBelowViewport = distanceBelowViewport;
  [...observers].forEach((observer) => observer.notify());
};

export const setListEndVisible = ({ isVisible }: ListEndVisibility) => {
  setListEndDistance({ distanceBelowViewport: isVisible ? 0 : Infinity });
};

export const resetIntersectionObserver = () => {
  observers.clear();
  state.distanceBelowViewport = Infinity;
};
