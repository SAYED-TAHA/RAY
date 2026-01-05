import { useState, useEffect, useCallback, useRef } from 'react';
import { useDebounce } from './useDebounce';

interface SearchFilters {
  query: string;
  category: string;
  location: string;
  rating: number;
  verified: boolean;
  sortBy: 'relevance' | 'rating' | 'newest' | 'name';
  sortOrder: 'asc' | 'desc';
}

interface UseAdvancedSearchOptions<T> {
  searchFunction: (filters: SearchFilters, page: number) => Promise<{ data: T[]; total: number; hasMore: boolean }>;
  initialFilters?: Partial<SearchFilters>;
  debounceMs?: number;
}

interface UseAdvancedSearchReturn<T> {
  filters: SearchFilters;
  results: T[];
  loading: boolean;
  total: number;
  hasMore: boolean;
  page: number;
  updateFilter: (key: keyof SearchFilters, value: any) => void;
  resetFilters: () => void;
  search: () => void;
  loadMore: () => void;
}

export const useAdvancedSearch = <T>(
  options: UseAdvancedSearchOptions<T>
): UseAdvancedSearchReturn<T> => {
  const { searchFunction, initialFilters = {}, debounceMs = 300 } = options;

  const [filters, setFilters] = useState<SearchFilters>({
    query: '',
    category: 'all',
    location: '',
    rating: 0,
    verified: false,
    sortBy: 'relevance',
    sortOrder: 'desc',
    ...initialFilters
  });

  const [results, setResults] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);

  const filtersRef = useRef(filters);
  const pageRef = useRef(page);
  const loadingRef = useRef(loading);

  useEffect(() => {
    filtersRef.current = filters;
  }, [filters]);

  useEffect(() => {
    pageRef.current = page;
  }, [page]);

  useEffect(() => {
    loadingRef.current = loading;
  }, [loading]);

  const debouncedQuery = useDebounce(filters.query, debounceMs);

  const search = useCallback(async (isLoadMore = false) => {
    if (loadingRef.current) return;

    setLoading(true);
    try {
      const searchPage = isLoadMore ? pageRef.current : 1;
      const result = await searchFunction(filtersRef.current, searchPage);
      
      if (isLoadMore) {
        setResults(prev => [...prev, ...result.data]);
        setPage(prev => prev + 1);
      } else {
        setResults(result.data);
        setPage(2);
      }
      
      setTotal(result.total);
      setHasMore(result.hasMore);
    } catch (error) {
      console.error('Search error:', error);
      setResults([]);
      setTotal(0);
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  }, [searchFunction]);

  const loadMore = useCallback(() => {
    if (hasMore && !loading) {
      search(true);
    }
  }, [hasMore, loading, search]);

  const updateFilter = useCallback((key: keyof SearchFilters, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters({
      query: '',
      category: 'all',
      location: '',
      rating: 0,
      verified: false,
      sortBy: 'relevance',
      sortOrder: 'desc',
      ...initialFilters
    });
    setResults([]);
    setPage(1);
  }, [initialFilters]);

  // Trigger search when debounced query or filters change
  useEffect(() => {
    search(false);
  }, [debouncedQuery, filters.category, filters.location, filters.rating, filters.verified, filters.sortBy, filters.sortOrder, search]);

  return {
    filters,
    results,
    loading,
    total,
    hasMore,
    page,
    updateFilter,
    resetFilters,
    search: () => search(false),
    loadMore
  };
};
