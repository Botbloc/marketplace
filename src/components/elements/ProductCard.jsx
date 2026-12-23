import React from "react";
import Link from "next/link";
import BlocIcon from "./BlocIcon";
import ProductVisual from "./ProductVisual";
import { categoryIcons, formatProductPrice } from "../../utils/productPresentation";

const ProductCard = ({ product, rank = 0 }) => (
    <Link
        href={`/product?id=${encodeURIComponent(product.id)}`}
        className="bloc-product-card"
        data-ranked={rank > 0 ? "true" : undefined}
    >
        {rank > 0 && (
            <div className="bloc-product-card-rank">
                <span className="bloc-rank-number">
                    <span className="visually-hidden">Rank </span>
                    {String(rank).padStart(2, "0")}
                </span>
                <span className="bloc-rank-label">Shortlisted pick</span>
                <span className="bloc-rank-icon">
                    <BlocIcon name={categoryIcons[product.category] || "cube"} size={19} />
                </span>
            </div>
        )}
        <div className="bloc-product-card-media">
            <ProductVisual
                image={product.img}
                name={product.product_name || product.name}
                category={product.category}
            />
            {Number.isFinite(product.stock) && (
                <span className={`bloc-stock-badge${product.stock > 0 ? "" : " is-unavailable"}`}>
                    {product.stock > 0 ? "In stock" : "Out of stock"}
                </span>
            )}
            <span className="bloc-card-arrow">
                <BlocIcon name="diagonal" size={18} />
            </span>
        </div>
        <div className="bloc-product-card-body">
            <span className="bloc-card-category">{product.category || "Components"}</span>
            <h3>{product.product_name || product.name || "Robotics component"}</h3>
            <div className="bloc-product-card-footer">
                <span>{formatProductPrice(product.price, product.currency)}</span>
                {Number.isFinite(product.rating) && product.rating > 0 && (
                    <span className="bloc-rating">
                        <span aria-hidden="true">★</span> {product.rating.toFixed(1)}
                        <span className="visually-hidden"> out of 5</span>
                    </span>
                )}
            </div>
        </div>
    </Link>
);

export default ProductCard;
