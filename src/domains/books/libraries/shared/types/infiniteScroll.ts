export interface InfiniteScrollParams {
  itemCount: number;
  canLoadMore: boolean;
  onLoadMore: () => void;
}

export interface InfiniteScrollEffectParams extends InfiniteScrollParams {
  endElement: HTMLElement | null;
}
