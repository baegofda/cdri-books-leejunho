export interface SearchHistoryParams {
  query: string;
}

export interface SearchHistoryListParams {
  searchHistories: string[];
}

export interface SearchHistoryCellIdParams {
  listId: string;
  index: number;
}

export interface AdjacentDeleteButtonParams {
  row: Element;
}
