import { fetchWithSessionAuth, fetchWithTokenAuth } from "./client";
import type { ProductFilters, ProductResponse, ProductsResponse, Products_type } from "../types/Product";

/** Keep filter encoding and cursor pagination consistent across product requests. */
export const buildProductParams = (filters: ProductFilters, cursor?: string | null) => {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (key === "brand") continue;
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  }
  filters.brand?.forEach((brand) => params.append("brand", brand));
  if (cursor) params.set("cursor", cursor);
  params.set("limit", "8");
  return params.toString();
};

export const fetchProductPage = (
  filters: ProductFilters,
  cursor?: string | null,
  signal?: AbortSignal
) => fetchWithSessionAuth<ProductsResponse>(
  `/api/products?${buildProductParams(filters, cursor)}`,
  { signal }
);

export const fetchProductById = (id: string, signal?: AbortSignal) =>
  fetchWithSessionAuth<ProductResponse>(`/api/products/${encodeURIComponent(id)}`, { signal });

export const fetchProducts = (): Promise<Products_type[]> =>
  fetchWithTokenAuth<Products_type[]>("/api/products");
