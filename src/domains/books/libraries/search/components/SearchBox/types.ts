export interface SearchBoxProps {
  defaultValue: string;
  searchHistories: string[];
  onSearchHistoryDelete: (query: string) => void;
  onSearchSubmit: (query: string) => void;
}
