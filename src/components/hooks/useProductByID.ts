"use client";

import { useEffect, useState } from "react";
import { fetchProductById } from "../../api/products";
import type { Product } from "../../types/Product";

/** Loads one product and cancels the request when its ID changes or the view closes. */
export function useProductByID(productID: string) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  useEffect(() => {
    if (!productID) {
        setProduct(null);
        setError("no product ID provided");
        return;
    }

    const controller = new AbortController();
    const { signal } = controller;

    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await fetchProductById(productID, controller.signal);

        setProduct(data.product);
        setLoading(false);
        
      } catch (err: any) {
        if (err.name === "AbortError") {
            return;
        }
        setError("Could not load product: " + err.message);
        console.error("Error fetching product:", err);
        setProduct(null);
      } finally {
        if (!signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchProduct();

    return () => {
      controller.abort();
    };
  }, [productID]);

  return { product, loading, error };
}
