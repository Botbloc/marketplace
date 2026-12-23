"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Product from "../../components/sections/Product";
import Product_display from "../../components/sections/Product_display";

function ProductDetails() {
    const id = useSearchParams().get("id");

    if (!id) {
        return (
            <div className="bloc-container bloc-product-empty">
                <h1>Choose a component</h1>
                <Link href="/productlist">Browse the marketplace</Link>
            </div>
        );
    }

    return (
        <div className="bloc-page bloc-product-page">
            <Product productID={id} />
            <Product_display theme="Suggestion" excludeId={id} />
        </div>
    );
}

export default function ProductPage() {
    return (
        <Suspense fallback={<p role="status">Loading component...</p>}>
            <ProductDetails />
        </Suspense>
    );
}
