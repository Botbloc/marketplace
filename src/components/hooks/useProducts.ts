"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { fetchProductPage } from "../../api/products";
import type { ProductFilters, ProductListItem } from "../../types/Product";

/** Loads filtered products and appends cursor pages with a short request cooldown. */
export function useProducts(filters: ProductFilters) {
  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [requestVersion, setRequestVersion] = useState(0);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const isFetchingRef = useRef(false);
  const cooldownRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchInitialProducts = useCallback(async (signal: AbortSignal) => {
    try {
        setInitialLoading(true);
        setError("");
        setProducts([]);
        setNextCursor(null);
        setHasMore(true);

        const data = await fetchProductPage(filters, null, signal);

        setProducts(data.products ?? []);
        setNextCursor(data.nextCursor ?? null);
        setHasMore(data.hasMore ?? false);
        
      } catch (err: any) {
        if (err.name === "AbortError") return;
        console.error(err);
        setError(err.message || "Could not load products");
        setNextCursor(null);
        setHasMore(false);
      } finally {
        if (!signal.aborted) setInitialLoading(false);
      }

  }, [filters]);

  const loadMore = useCallback(async () => {
    if (!nextCursor || !hasMore) return;
    if (isFetchingRef.current) return;
    if (cooldownRef.current) return;

    try {
      isFetchingRef.current = true;
      setLoadingMore(true);
      setError("");

      const data = await fetchProductPage(filters, nextCursor);

      setProducts((prev) => [...prev, ...(data.products ?? [])]);
      setNextCursor(data.nextCursor ?? null);
      setHasMore(data.hasMore ?? false);

      cooldownRef.current = setTimeout(() => {
        cooldownRef.current = null;
      }, 500);

    } catch (err: any) {
      console.error(err);
      setError(err.message || "Could not load more products");
      cooldownRef.current = setTimeout(() => {
        cooldownRef.current = null;
      }, 1500);
    } finally {
      isFetchingRef.current = false;
      setLoadingMore(false);
    }
  }, [nextCursor, hasMore, filters]);

  useEffect(() => {
    const controller = new AbortController();
    fetchInitialProducts(controller.signal);
    return () => {
      controller.abort();
      if (cooldownRef.current) {
        clearTimeout(cooldownRef.current);
      }
    };
  }, [fetchInitialProducts, requestVersion]);


  return {
    products,
    error,
    initialLoading,
    loadingMore,
    hasMore,
    loadMore,
    retry: () => setRequestVersion(version => version + 1),
  };
}
