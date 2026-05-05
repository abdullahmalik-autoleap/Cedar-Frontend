"use client";

import { useEffect, useState } from "react";

interface UsePaginatedListOptions {
  initialPage?: number;
  debounceMs?: number;
}

/**
 * Shared list-state helper used by feature hooks.
 * Keeps paging/search behavior consistent across list-heavy screens.
 */
export const usePaginatedList = (options?: UsePaginatedListOptions) => {
  const [page, setPage] = useState(options?.initialPage ?? 0);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, options?.debounceMs ?? 300);

    return () => window.clearTimeout(timer);
  }, [options?.debounceMs, search]);

  useEffect(() => {
    setPage(0);
  }, [debouncedSearch]);

  return {
    page,
    setPage,
    search,
    setSearch,
    debouncedSearch,
  };
};
