import SearchHistoryItem from '@/domains/books/libraries/search/components/SearchHistory/SearchHistoryItem';
import SearchHistoryRoot from '@/domains/books/libraries/search/components/SearchHistory/SearchHistoryRoot';

const SearchHistory = Object.assign(SearchHistoryRoot, {
  Item: SearchHistoryItem,
});

export default SearchHistory;
