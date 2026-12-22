"use client";
import React, { useContext, useState } from "react";
import Link from "next/link";
import CartContext from "../../global_quantity/CartContext";
import Notification from "../elements/Notification";
import BlocIcon from "../elements/BlocIcon";
import ProductGallery from "./ProductGallery";
import ProductDetails from "./ProductDetails";
import { useProductByID } from "../hooks/useProductByID";
import { formatProductPrice } from "../../utils/productPresentation";

const ProductPurchase = ({ product }) => {
    const { addCart } = useContext(CartContext);
    const [quantity, setQuantity] = useState(1);
    const [adding, setAdding] = useState(false);
    const [message, setMessage] = useState("");
    const [toastVisible, setToastVisible] = useState(false);
    const stockKnown = Number.isFinite(product.stock);
    const unavailable =
        !product.preorder &&
        ((stockKnown && product.stock <= 0) || /out.of.stock/i.test(product.status || ""));
    const maxQuantity =
        stockKnown && !product.preorder ? Math.max(0, Math.floor(product.stock)) : undefined;
    const hasPrice =
        product.price !== undefined &&
        product.price !== null &&
        product.price !== "" &&
        Number.isFinite(Number(product.price));
    const quantityValid =
        Number.isInteger(quantity) &&
        quantity >= 1 &&
        (maxQuantity === undefined || quantity <= maxQuantity);
    const specs = Object.entries(product.specs || {}).slice(0, 2);
    const name = product.product_name || product.name || "Robotics component";
    const stockText = product.preorder
        ? "Available to preorder"
        : unavailable
        ? "Out of stock"
        : product.status || (stockKnown ? "In stock" : "Check availability");

    const updateQuantity = (value) => {
        if (value === "") return setQuantity("");
        const next = Number(value);
        if (Number.isInteger(next) && next >= 1)
            setQuantity(Math.min(next, maxQuantity || Infinity));
    };

    const confirmToCart = async () => {
        if (!quantityValid || unavailable || !hasPrice || adding) return;
        setAdding(true);
        try {
            const reply = await addCart(product.id, quantity, product);
            setMessage(reply || "Unable to add this component. Please try again.");
        } catch {
            setMessage("Unable to add this component. Please try again.");
        } finally {
            setToastVisible(true);
            setAdding(false);
        }
    };

    return (
        <div className="bloc-product-summary">
            <div className="bloc-product-title">
                <p className="bloc-eyebrow">{product.category || "Robotics components"}</p>
                <h1>{name}</h1>
                <div className="bloc-product-meta">
                    <span>SKU: {product.id}</span>
                    {Number.isFinite(product.rating) && product.rating > 0 && (
                        <span className="bloc-rating">
                            ★ {Math.min(5, product.rating).toFixed(1)} / 5
                        </span>
                    )}
                    {product.condition && (
                        <span className="bloc-condition">
                            {product.condition.replace(/[_-]/g, " ")}
                        </span>
                    )}
                </div>
                {product.description && (
                    <p className="bloc-product-description">{product.description}</p>
                )}
            </div>
            {specs.length > 0 && (
                <dl className="bloc-spec-preview">
                    {specs.map(([key, value]) => (
                        <div key={key}>
                            <dt>{key}</dt>
                            <dd>{String(value)}</dd>
                        </div>
                    ))}
                </dl>
            )}
            <div className="bloc-purchase-card">
                <div className="bloc-price-row">
                    <div>
                        <span className="bloc-price-label">Component price</span>
                        <p className="bloc-product-price">
                            {formatProductPrice(product.price, product.currency)}
                        </p>
                    </div>
                    <span className={`bloc-availability${unavailable ? " is-unavailable" : ""}`}>
                        <span className="bloc-status-dot" />
                        {stockText}
                    </span>
                </div>
                {product.delivery_status && (
                    <p className="bloc-delivery-note">
                        <BlocIcon name="truck" size={17} />
                        {product.delivery_status}
                    </p>
                )}
                <label className="bloc-quantity-label" htmlFor="product-quantity">
                    Quantity
                    {stockKnown && product.stock > 0 && <span>{product.stock} available</span>}
                </label>
                <div className="bloc-purchase-actions">
                    <div className="bloc-quantity-control">
                        <button
                            type="button"
                            aria-label="Decrease quantity"
                            onClick={() => updateQuantity(Number(quantity) - 1)}
                            disabled={adding || unavailable || Number(quantity) <= 1}
                        >
                            <BlocIcon name="minus" size={16} />
                        </button>
                        <input
                            id="product-quantity"
                            type="number"
                            inputMode="numeric"
                            min="1"
                            max={maxQuantity}
                            step="1"
                            value={quantity}
                            onChange={(event) => updateQuantity(event.target.value)}
                            onBlur={() => {
                                if (!quantityValid) setQuantity(1);
                            }}
                            disabled={adding || unavailable}
                        />
                        <button
                            type="button"
                            aria-label="Increase quantity"
                            onClick={() => updateQuantity(Number(quantity) + 1)}
                            disabled={
                                adding ||
                                unavailable ||
                                (maxQuantity !== undefined && Number(quantity) >= maxQuantity)
                            }
                        >
                            <BlocIcon name="plus" size={16} />
                        </button>
                    </div>
                    <button
                        type="button"
                        className="bloc-button bloc-button-accent"
                        onClick={confirmToCart}
                        disabled={adding || unavailable || !quantityValid || !hasPrice}
                    >
                        <BlocIcon name="bag" size={19} />
                        {adding
                            ? "Adding…"
                            : unavailable
                            ? "Out of stock"
                            : !hasPrice
                            ? "Price on request"
                            : product.preorder
                            ? "Preorder"
                            : "Add to cart"}
                    </button>
                </div>
                <p className="bloc-purchase-note">
                    {unavailable
                        ? "Contact us for restock information."
                        : "Check specifications and delivery details before ordering."}
                </p>
            </div>
            <div className="bloc-product-help">
                <span>
                    <BlocIcon name="tools" size={19} />
                    Need a hand with your build?
                </span>
                <Link href="/contact_us" className="bloc-text-link">
                    Let’s talk
                    <BlocIcon name="arrow" size={16} />
                </Link>
            </div>
            <Notification
                message={message}
                visible={toastVisible}
                onClose={() => setToastVisible(false)}
            />
            <span className="visually-hidden" role="status">
                {toastVisible ? message : ""}
            </span>
        </div>
    );
};

const Product = ({ productID }) => {
    const { product, loading, error } = useProductByID(productID);

    return (
        <div className="bloc-product-content bloc-container">
            <nav className="bloc-breadcrumb" aria-label="Breadcrumb">
                <Link href="/">Home</Link>
                <span aria-hidden="true">/</span>
                <Link href="/productlist">Marketplace</Link>
                <span aria-hidden="true">/</span>
                <span aria-current="page">
                    {loading ? "Component" : product?.product_name || product?.name || "Component"}
                </span>
            </nav>
            {loading ? (
                <div className="bloc-product-loading" role="status">
                    <div className="bloc-loading-art">
                        <BlocIcon name="cube" size={48} />
                    </div>
                    <div>
                        <p className="bloc-eyebrow">Finding your building block</p>
                        <h1>Loading component…</h1>
                        <p>The details are on their way.</p>
                    </div>
                </div>
            ) : error || !product ? (
                <div className="bloc-product-empty" role="alert">
                    <BlocIcon name="cube" size={40} />
                    <h1>This component is unavailable.</h1>
                    <p>
                        We couldn’t load the product details. Try again shortly, or explore the
                        marketplace.
                    </p>
                    <Link href="/productlist" className="bloc-button bloc-button-primary">
                        Back to marketplace
                        <BlocIcon name="arrow" size={18} />
                    </Link>
                </div>
            ) : (
                <>
                    <div className="bloc-product-layout">
                        <ProductGallery key={productID} product={product} />
                        <ProductPurchase key={productID} product={product} />
                    </div>
                    <ProductDetails key={productID} product={product} />
                </>
            )}
        </div>
    );
};

export default Product;
