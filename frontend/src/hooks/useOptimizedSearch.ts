import { useState, useEffect, useCallback, useMemo } from 'react';
import { useDebounce } from './useDebounce';

interface UseOptimizedSearchOptions {
  debounceDelay?: number;
  minSearchLength?: number;
  maxResults?: number;
}

export const useOptimizedSearch = <T>(
  items: T[],
  searchFn: (item: T, query: string) => boolean,
  options: UseOptimizedSearchOptions = {}
) => {
  const {
    debounceDelay = 300,
    minSearchLength = 2,
    maxResults = 50
  } = options;

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  
  const debouncedQuery = useDebounce(searchQuery, debounceDelay);

  const filteredItems = useMemo(() => {
    if (debouncedQuery.length < minSearchLength) {
      return items.slice(0, maxResults);
    }

    setIsSearching(true);
    const filtered = items.filter(item => searchFn(item, debouncedQuery));
    setIsSearching(false);
    
    return filtered.slice(0, maxResults);
  }, [items, debouncedQuery, searchFn, minSearchLength, maxResults]);

  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  return {
    searchQuery,
    debouncedQuery,
    filteredItems,
    isSearching,
    handleSearchChange,
    setSearchQuery
  };
};
