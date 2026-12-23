"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { apiClient, extractList } from "./api-client";

export interface UseServerDropdownOptions<T> {
  endpoint: string;
  baseParams?: Record<string, string | number | boolean | undefined>;
  limit?: number;
  debounceMs?: number;
  enabled?: boolean;
  initialItems?: T[];
  transform?: (raw: any) => T;
}

/**
 * Reusable hook for server-side searchable, paginated dropdowns with:
 * - Debounced remote search (default 300ms)
 * - Automatic AbortController cancellation of obsolete requests
 * - Infinite scroll pagination (`loadMore`) supporting >1000 records
 * - Preserved selected/pinned items across searches and edits
 */
export function useServerDropdown<T extends { id: string }>({
  endpoint,
  baseParams = {},
  limit = 20,
  debounceMs = 300,
  enabled = true,
  initialItems = [],
  transform,
}: UseServerDropdownOptions<T>) {
  const [items, setItems] = useState<T[]>(initialItems);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const lastFetchedKeyRef = useRef<string>("");
  const pinnedMapRef = useRef<Map<string, T>>(new Map());
  const baseParamsJson = JSON.stringify(baseParams);

  const mergeWithPinned = useCallback((fetched: T[]): T[] => {
    if (pinnedMapRef.current.size === 0) return fetched;
    const seen = new Set(fetched.map((i) => i.id));
    const extras: T[] = [];
    pinnedMapRef.current.forEach((val, key) => {
      if (!seen.has(key)) extras.push(val);
    });
    return extras.length > 0 ? [...extras, ...fetched] : fetched;
  }, []);

  const fetchPage = useCallback(
    async (targetPage: number, query: string, append: boolean) => {
      if (!enabled) return;
      const parsedBase = JSON.parse(baseParamsJson);
      const reqKey = `${endpoint}|${baseParamsJson}|${query}|${targetPage}|${limit}`;
      if (!append && reqKey === lastFetchedKeyRef.current) return;

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      if (append) {
        setIsLoadingMore(true);
      } else {
        setIsLoading(true);
      }

      try {
        const res: any = await apiClient.get(
          endpoint,
          {
            ...parsedBase,
            page: targetPage,
            limit,
            ...(query.trim() ? { search: query.trim() } : {}),
          },
          undefined,
          { signal: controller.signal },
        );
        if (controller.signal.aborted) return;

        lastFetchedKeyRef.current = reqKey;
        const rawList = extractList<any>(res);
        const mapped = transform ? rawList.map(transform) : (rawList as T[]);
        const totalPages = Number(res?.totalPages ?? res?.pagination?.totalPages ?? 1);

        setPage(targetPage);
        setHasMore(
          totalPages > targetPage ||
            (totalPages <= 1 && rawList.length >= limit && res?.total == null),
        );
        setItems((prev) => {
          if (append) {
            const seen = new Set(prev.map((i) => i.id));
            const next = [...prev];
            for (const row of mapped) {
              if (!seen.has(row.id)) {
                seen.add(row.id);
                next.push(row);
              }
            }
            return next;
          }
          return mergeWithPinned(mapped);
        });
      } catch (err: any) {
        if (err?.name === "AbortError" || controller.signal.aborted) return;
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
          setIsLoadingMore(false);
        }
      }
    },
    [endpoint, baseParamsJson, limit, enabled, transform, mergeWithPinned],
  );

  // Initial load when enabled or baseParams change
  useEffect(() => {
    if (!enabled) return;
    lastFetchedKeyRef.current = "";
    fetchPage(1, "", false);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      abortRef.current?.abort();
    };
  }, [enabled, baseParamsJson, fetchPage]);

  const onSearch = useCallback(
    (q: string) => {
      setSearchQuery(q);
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        fetchPage(1, q, false);
      }, debounceMs);
    },
    [fetchPage, debounceMs],
  );

  const onLoadMore = useCallback(() => {
    if (!hasMore || isLoadingMore || isLoading) return;
    fetchPage(page + 1, searchQuery, true);
  }, [hasMore, isLoadingMore, isLoading, fetchPage, page, searchQuery]);

  /** Pin a selected or newly created record so it stays visible even if outside page 1. */
  const pinItem = useCallback((item: T) => {
    if (!item?.id) return;
    pinnedMapRef.current.set(item.id, item);
    setItems((prev) => (prev.some((p) => p.id === item.id) ? prev : [item, ...prev]));
  }, []);

  return {
    items,
    setItems,
    isLoading,
    isLoadingMore,
    hasMore,
    onSearch,
    onLoadMore,
    pinItem,
    reload: () => {
      lastFetchedKeyRef.current = "";
      return fetchPage(1, searchQuery, false);
    },
  };
}
