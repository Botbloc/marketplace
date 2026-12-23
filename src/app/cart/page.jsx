"use client";
import React, { useContext, useEffect, useRef, useState } from "react";
import Link from "next/link";
import CartContext from "../../global_quantity/CartContext";
import ProductContext from "../../global_quantity/ProductContext";
import Product_display from "../../components/sections/Product_display";
import ProductVisual from "../../components/elements/ProductVisual";
import BlocIcon from "../../components/elements/BlocIcon";
import { formatProductPrice } from "../../utils/productPresentation";

const Cart = () => {
    const { cart, cartLoaded, removeCart } = useContext(CartContext);
    const { allProducts } = useContext(ProductContext);
    const [selected, setSelected] = useState([]);
    const [removing, setRemoving] = useState(false);
    const [message, setMessage] = useState("");
    const selectAllRef = useRef(null);
    const selectedIds = selected.filter((id) => cart.some((item) => item.id === id));
    const allSelected = cart.length > 0 && selectedIds.length === cart.length;
    const itemCount = cart.reduce((count, item) => count + Number(item.quantity), 0);
    const totals = Object.entries(
        cart.reduce((sums, item) => {
            const currency = item.currency || "$";
            sums[currency] = (sums[currency] || 0) + Number(item.price) * Number(item.quantity);
            return sums;
        }, {})
    );

    useEffect(() => {
        if (selectAllRef.current)
            selectAllRef.current.indeterminate = selectedIds.length > 0 && !allSelected;
    }, [selectedIds.length, allSelected, cartLoaded]);

    const remove = async (ids) => {
        if (removing) return;
        setRemoving(true);
        setMessage("");
        try {
            const error = await removeCart(ids);
            if (error) setMessage(String(error));
            else {
                const removedIds = Array.isArray(ids) ? ids : [ids];
                setSelected((previous) => previous.filter((id) => !removedIds.includes(id)));
                setMessage(
                    removedIds.length === 1
                        ? "Component removed from your cart."
                        : "Selected components removed from your cart."
                );
            }
        } catch {
            setMessage("We couldn’t update your cart. Please try again.");
        } finally {
            setRemoving(false);
        }
    };

    return (
        <div className="bloc-page bloc-cart">
            <div className="cart_window bloc-container">
                <nav className="cart-breadcrumb" aria-label="Breadcrumb">
                    <Link href="/">Home</Link>
                    <span aria-hidden="true">/</span>
                    <Link href="/productlist">Shop</Link>
                    <span aria-hidden="true">/</span>
                    <span aria-current="page">Cart</span>
                </nav>
                <div className="cart_heading">
                    <div>
                        <p className="bloc-eyebrow">Your next build starts here</p>
                        <h1>Your shopping cart.</h1>
                        <p>
                            {cartLoaded
                                ? `${itemCount} item${
                                      itemCount === 1 ? "" : "s"
                                  } for your next idea.`
                                : "Loading your components…"}
                        </p>
                    </div>
                    <Link href="/productlist" className="bloc-text-link">
                        <BlocIcon name="arrow" size={17} style={{ transform: "rotate(180deg)" }} />
                        Continue shopping
                    </Link>
                </div>
                <div className="cart_session">
                    <section
                        className="cart_detail"
                        aria-labelledby="cart-products-heading"
                        aria-busy={!cartLoaded || removing}
                    >
                        <div className="cart-list-heading">
                            <div>
                                <h2 id="cart-products-heading">Your components</h2>
                                <span>
                                    {cart.length} product{cart.length === 1 ? "" : "s"}
                                </span>
                            </div>
                            <button
                                type="button"
                                className="cart-remove-selected"
                                onClick={() => remove(selectedIds)}
                                disabled={!selectedIds.length || removing}
                            >
                                <BlocIcon name="close" size={15} />
                                Remove selected
                                {selectedIds.length > 0 ? ` (${selectedIds.length})` : ""}
                            </button>
                        </div>
                        {!cartLoaded ? (
                            <div className="cart-empty" role="status">
                                <BlocIcon name="bag" size={34} />
                                <h3>Getting your cart ready.</h3>
                                <p>Your components are on their way.</p>
                            </div>
                        ) : cart.length === 0 ? (
                            <div className="cart-empty">
                                <span className="cart-empty-icon">
                                    <BlocIcon name="bag" size={30} />
                                </span>
                                <h3>A little space for your next idea.</h3>
                                <p>
                                    Your cart is empty. Find the right building blocks in the
                                    marketplace.
                                </p>
                                <Link
                                    href="/productlist"
                                    className="bloc-button bloc-button-primary"
                                >
                                    Explore components
                                    <BlocIcon name="arrow" size={17} />
                                </Link>
                            </div>
                        ) : (
                            <div className="product_container">
                                <table className="cart-table">
                                    <caption className="visually-hidden">
                                        Components in your shopping cart
                                    </caption>
                                    <thead>
                                        <tr>
                                            <th className="cart-select-cell">
                                                <input
                                                    ref={selectAllRef}
                                                    type="checkbox"
                                                    aria-label="Select all products"
                                                    checked={allSelected}
                                                    disabled={removing}
                                                    onChange={(event) =>
                                                        setSelected(
                                                            event.target.checked
                                                                ? cart.map((item) => item.id)
                                                                : []
                                                        )
                                                    }
                                                />
                                            </th>
                                            <th scope="col">Product</th>
                                            <th scope="col" className="cart-unit-price">
                                                Unit price
                                            </th>
                                            <th scope="col" className="cart-quantity">
                                                Qty
                                            </th>
                                            <th scope="col" className="cart-subtotal">
                                                Subtotal
                                            </th>
                                            <th>
                                                <span className="visually-hidden">Remove</span>
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {cart.map((item) => {
                                            const product =
                                                allProducts.find(
                                                    (product) =>
                                                        product.id.toLowerCase() ===
                                                        item.id.toLowerCase()
                                                ) || item;
                                            return (
                                                <tr
                                                    key={item.id}
                                                    className={
                                                        selectedIds.includes(item.id)
                                                            ? "is-selected"
                                                            : ""
                                                    }
                                                >
                                                    <td className="cart-select-cell">
                                                        <input
                                                            type="checkbox"
                                                            aria-label={`Select ${item.product_name}`}
                                                            checked={selectedIds.includes(item.id)}
                                                            disabled={removing}
                                                            onChange={(event) =>
                                                                setSelected((previous) =>
                                                                    event.target.checked
                                                                        ? [...previous, item.id]
                                                                        : previous.filter(
                                                                              (id) => id !== item.id
                                                                          )
                                                                )
                                                            }
                                                        />
                                                    </td>
                                                    <td>
                                                        <Link
                                                            href={`/product?id=${encodeURIComponent(
                                                                item.id
                                                            )}`}
                                                            className="cart-product-link"
                                                        >
                                                            <span className="cart-product-image">
                                                                <ProductVisual
                                                                    image={product.img}
                                                                    name={item.product_name}
                                                                    category={product.category}
                                                                />
                                                            </span>
                                                            <span className="cart-product-name">
                                                                <strong>{item.product_name}</strong>
                                                                <span>
                                                                    {product.category ||
                                                                        "Robotics component"}
                                                                </span>
                                                                <small>SKU: {item.id}</small>
                                                            </span>
                                                        </Link>
                                                    </td>
                                                    <td className="cart-unit-price">
                                                        {formatProductPrice(
                                                            item.price,
                                                            item.currency
                                                        )}
                                                    </td>
                                                    <td className="cart-quantity">
                                                        <span>{item.quantity}</span>
                                                    </td>
                                                    <td className="cart-subtotal">
                                                        {formatProductPrice(
                                                            item.price * item.quantity,
                                                            item.currency
                                                        )}
                                                    </td>
                                                    <td className="cart-remove-cell">
                                                        <button
                                                            type="button"
                                                            className="cart-remove"
                                                            disabled={removing}
                                                            aria-label={`Remove ${item.product_name}`}
                                                            onClick={() => remove(item.id)}
                                                        >
                                                            <BlocIcon name="close" size={17} />
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                        <p className="cart-update-status" role="status">
                            {message}
                        </p>
                        <div className="cart-list-footer">
                            <BlocIcon name="cube" size={17} />
                            <span>One component closer to your next build.</span>
                        </div>
                    </section>
                    <aside className="payment_session" aria-labelledby="cart-summary-heading">
                        <p className="bloc-eyebrow">The bigger picture</p>
                        <h2 id="cart-summary-heading">Order summary</h2>
                        <div className="calc_session">
                            <div className="total_calc">
                                <span>Items</span>
                                <span>{itemCount}</span>
                            </div>
                            {totals.map(([currency, amount]) => (
                                <div className="total_calc" key={currency}>
                                    <span>Products{totals.length > 1 ? ` (${currency})` : ""}</span>
                                    <strong>{formatProductPrice(amount, currency)}</strong>
                                </div>
                            ))}
                            <div className="total_calc cart-delivery">
                                <span>Delivery</span>
                                <span>Confirmed with your order</span>
                            </div>
                        </div>
                        <div className="total_cost">
                            <span>Subtotal</span>
                            <div>
                                {totals.length ? (
                                    totals.map(([currency, amount]) => (
                                        <strong key={currency}>
                                            {formatProductPrice(amount, currency)}
                                        </strong>
                                    ))
                                ) : (
                                    <strong>{formatProductPrice(0)}</strong>
                                )}
                            </div>
                        </div>
                        <button
                            type="button"
                            className="payment_button bloc-button bloc-button-primary"
                            disabled
                        >
                            Proceed to checkout
                            <BlocIcon name="arrow" size={18} />
                        </button>
                        <p className="cart-checkout-note">
                            Online checkout isn’t available yet. Contact us to discuss your order.
                        </p>
                        <Link href="/contact_us" className="bloc-text-link">
                            Talk to BotBloc
                            <BlocIcon name="arrow" size={16} />
                        </Link>
                    </aside>
                </div>
            </div>
            <Product_display theme="Suggestion" />
        </div>
    );
};

export default Cart;
