import React from "react";
import type { ProductPageProps } from "../../../types/Product";
import Product from "../../../components/sections/Product";
import Product_display from "../../../components/sections/Product_display";

const Product_id = async ({ params }: ProductPageProps) => {
    const { id } = await params;

    return (
        <div className="bloc-page bloc-product-page">
            <Product productID={id} />
            <Product_display theme="Suggestion" excludeId={id} />
        </div>
    );
};

export default Product_id;
