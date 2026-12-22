"use client";
import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import ProductContext from "../../global_quantity/ProductContext";
import CartContext from "../../global_quantity/CartContext";
import ProductCard from "../elements/ProductCard";
import SectionHeading from "../elements/SectionHeading";
import SlideButton from "../elements/SlideButton";
import Carousel_indicator from "../elements/Carousel_indicator";
import BlocIcon from "../elements/BlocIcon";

const Product_display = ({ theme, excludeId = "", category = "" }) => {
    const { allProducts } = useContext(ProductContext);
    const { cart } = useContext(CartContext);
    const listRef = useRef(null);
    const requestedIndexRef = useRef(null);
    const [scrollState, setScrollState] = useState({ current: 0, visible: [] });
    const trending = theme === "Trending";

    const preferredCategories = useMemo(() => {
        const currentProduct = allProducts.find(
            (product) => product.id.toLowerCase() === excludeId.toLowerCase()
        );
        const cartIds = new Set(cart.map((item) => item.id.toLowerCase()));
        const categories = [
            category,
            currentProduct?.category,
            ...allProducts
                .filter((product) => cartIds.has(product.id.toLowerCase()))
                .map((product) => product.category),
        ];
        return new Set(categories.filter(Boolean).map((value) => value.toLowerCase()));
    }, [allProducts, cart, category, excludeId]);

    const products = useMemo(() => {
        const availability = (product) =>
            Number.isFinite(product.stock) ? (product.stock > 0 ? 2 : 0) : 1;
        const relevant = (product) =>
            preferredCategories.has(product.category?.toLowerCase()) ? 1 : 0;
        return allProducts
            .filter(
                (product) =>
                    product.id.toLowerCase() !== excludeId.toLowerCase() &&
                    (!trending || product.rating >= 5)
            )
            .sort(
                (a, b) =>
                    availability(b) - availability(a) ||
                    (!trending ? relevant(b) - relevant(a) : 0) ||
                    (b.rating || 0) - (a.rating || 0)
            )
            .slice(0, 10);
    }, [allProducts, excludeId, preferredCategories, trending]);

    useEffect(() => {
        const list = listRef.current;
        if (!list) return;
        let frame = null;
        requestedIndexRef.current = null;
        list.scrollLeft = 0;

        const updateScrollState = () => {
            frame = null;
            const bounds = list.getBoundingClientRect();
            const cards = Array.from(list.children);
            let nearestIndex = 0;
            let nearestDistance = Infinity;
            const visible = cards.map((card, index) => {
                const rect = card.getBoundingClientRect();
                const distance = Math.abs(rect.left - bounds.left);
                if (distance < nearestDistance) {
                    nearestDistance = distance;
                    nearestIndex = index;
                }
                return (
                    Math.max(
                        0,
                        Math.min(rect.right, bounds.right) - Math.max(rect.left, bounds.left)
                    ) >=
                    rect.width * 0.5
                );
            });
            const atEnd =
                list.scrollWidth > list.clientWidth &&
                list.scrollLeft + list.clientWidth >= list.scrollWidth - 1;
            setScrollState({
                current: requestedIndexRef.current ?? (atEnd ? cards.length - 1 : nearestIndex),
                visible,
            });
        };
        const scheduleUpdate = () => {
            if (frame === null) frame = window.requestAnimationFrame(updateScrollState);
        };
        const manualInteraction = () => {
            requestedIndexRef.current = null;
        };
        const observer = new ResizeObserver(() => {
            const selectedCard = list.children[requestedIndexRef.current];
            if (selectedCard)
                list.scrollLeft = Math.min(
                    selectedCard.offsetLeft,
                    list.scrollWidth - list.clientWidth
                );
            scheduleUpdate();
        });
        observer.observe(list);
        list.addEventListener("scroll", scheduleUpdate, { passive: true });
        list.addEventListener("wheel", manualInteraction, { passive: true });
        list.addEventListener("pointerdown", manualInteraction, { passive: true });
        list.addEventListener("touchstart", manualInteraction, { passive: true });
        updateScrollState();
        return () => {
            observer.disconnect();
            list.removeEventListener("scroll", scheduleUpdate);
            list.removeEventListener("wheel", manualInteraction);
            list.removeEventListener("pointerdown", manualInteraction);
            list.removeEventListener("touchstart", manualInteraction);
            if (frame !== null) window.cancelAnimationFrame(frame);
        };
    }, [products]);

    const selectProduct = (index, reveal = true) => {
        const list = listRef.current;
        const next = Math.min(Math.max(index, 0), products.length - 1);
        const card = list?.children[next];
        if (!card) return;
        requestedIndexRef.current = next;
        setScrollState((previous) => ({ ...previous, current: next }));
        if (reveal)
            list.scrollTo({
                left: Math.min(card.offsetLeft, list.scrollWidth - list.clientWidth),
                behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
                    ? "auto"
                    : "smooth",
            });
    };

    if (!products.length) return null;
    const current = Math.min(scrollState.current, products.length - 1);
    const contextual = !trending && preferredCategories.size > 0;

    return (
        <section
            className="product_display"
            aria-label={trending ? "Featured components" : "Suggested components"}
        >
            <div className="product_display_kicker">
                <span className="product_display_symbol">
                    <BlocIcon name={trending ? "sensor" : "cube"} size={21} />
                </span>
                <span>
                    {trending
                        ? "The community shortlist"
                        : contextual
                        ? "For your current build"
                        : "Discover your next bloc"}
                </span>
                <span className="product_display_ranked-label">Ranked picks</span>
            </div>
            <SectionHeading
                title={trending ? "Top-rated building blocks." : "Suggested for you."}
                description={
                    trending
                        ? "Highly rated components. A good place to start."
                        : contextual
                        ? "A shortlist from the categories in your current build, with available components first."
                        : "Available components, ordered by rating. Find your next starting point."
                }
                href="/productlist"
                linkText="Explore all components"
            />
            <ul
                className="product_display_inner"
                ref={listRef}
                aria-label={trending ? "Featured products" : "Suggested products"}
                onKeyDown={(event) => {
                    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
                        event.preventDefault();
                        const next = Math.min(
                            Math.max(current + (event.key === "ArrowRight" ? 1 : -1), 0),
                            products.length - 1
                        );
                        selectProduct(next);
                        listRef.current?.children[next]
                            ?.querySelector("a")
                            ?.focus({ preventScroll: true });
                    }
                }}
            >
                {products.map((product, index) => (
                    <li
                        key={product.id}
                        data-current={index === current ? "true" : undefined}
                        onFocus={() => selectProduct(index, false)}
                    >
                        <ProductCard product={product} rank={index + 1} />
                    </li>
                ))}
            </ul>
            <div className="product_display_navigation">
                <SlideButton
                    dir="left"
                    onClick={() => selectProduct(current - 1)}
                    disabled={current === 0}
                />
                <div className="product_display_progress">
                    <Carousel_indicator
                        item_list={scrollState.visible}
                        activeIndex={current}
                        onSelect={selectProduct}
                        labels={products.map((product) => product.product_name || product.name)}
                    />
                    <span
                        className="product_display_position"
                        role="status"
                        aria-label={`Product ${current + 1} of ${products.length}`}
                    >
                        <strong>{String(current + 1).padStart(2, "0")}</strong>
                        <span>/</span>
                        {String(products.length).padStart(2, "0")}
                    </span>
                </div>
                <SlideButton
                    dir="right"
                    onClick={() => selectProduct(current + 1)}
                    disabled={current === products.length - 1}
                />
            </div>
        </section>
    );
};

export default Product_display;
