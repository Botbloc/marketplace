"use client";
import { useCallback, useEffect, useState } from "react";
import { addUserCartItem, fetchUserCart, mergeUserCart, removeUserCartItems } from "../../api/cart";
import type { CartItem, PendingCartMerge, UseCartProps } from "../../types/Cart";

/** Manages the cloud cart and persists merge IDs so retries remain idempotent. */
export const useCart = ({local_cart = [] }: UseCartProps = {}) => {
    const [cloud_cart, setCloudCart] = useState<CartItem[]>([]);
    const [error, setError] = useState("");

    const fetchCart = useCallback(async () => {
        try {
            setError("");
            const data = await fetchUserCart();

            setCloudCart(data.cart ?? []);
        } catch (err) {
            console.log("Error fetching cart: ", err);
            setError(err instanceof Error ? err.message : "Error fetching cart");
        }
    }, []);

    const mergeCart = useCallback( async (local_cart : CartItem[] ): Promise<CartItem[]> => {
        const existing = localStorage.getItem("pendingCartMerge");

        const pendingMerge: PendingCartMerge = existing
            ? JSON.parse(existing)
            : {
                mergeRequestId: crypto.randomUUID(),
                items: local_cart,
                createdAt: new Date().toISOString(),
            };

        localStorage.setItem("pendingCartMerge", JSON.stringify(pendingMerge));

        try {
            const result = await mergeUserCart({
                mergeRequestId: pendingMerge.mergeRequestId,
                items: pendingMerge.items,
            });

            localStorage.removeItem("pendingCartMerge");
            localStorage.removeItem("cart");

            return result.cart.items;
        } catch (error) {
            // Keep pendingCartMerge in localStorage.
            // Retry later with the same mergeRequestId.
            throw error;
        }
    },[]);


    const addCart = useCallback(
        async (productId: string, quantity: number): Promise<CartItem[] | null> => {
            try {
                
                setError("");
                 if (!productId) {
                    throw new Error("Product ID is required");
                }

                if (quantity <= 0) {
                    throw new Error("Quantity must be greater than 0");
                }
                const data = await addUserCartItem(productId, quantity);

                return data?.cart?.items || [];
            } catch (err) {
                console.log("Error updating cart: ", err);
                setError(err instanceof Error ? err.message : "Error updating cart");
                return null;
            }
        },
        []
    );

    const removeCartItems = useCallback(
        async (productIds: string | string[]): Promise<CartItem[] | null> => {
            try {
            setError("");

            const ids = Array.isArray(productIds) ? productIds : [productIds];

            if (ids.length === 0) {
                throw new Error("At least one product ID is required");
            }

            const data = await removeUserCartItems(ids);

            return data?.cart?.items || [];
            } catch (err) {
            console.log("Error removing cart item(s):", err);
            setError(err instanceof Error ? err.message : "Error removing cart item(s)");
            return null;
            }
        },
        []
    );



    useEffect(() => {
        fetchCart();
    }, [fetchCart]);

    return { cloud_cart , mergeCart, addCart, removeCartItems, error };
}
