"use client";
import React, { useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import Sidebar from "../../components/layout/Product_Filter";
import SubHeader from "../../components/layout/SubHeader";
import ProductCard from "../../components/elements/ProductCard";
import Product_display from "../../components/sections/Product_display";
import SidebarLayer from "../../components/layout/SidebarLayer";
import { useSidebar } from "../../global_quantity/SidebarContext";
import { useProducts } from "../../components/hooks/useProducts";
import FilterTag from "../../components/elements/FilterTag";
import BlocIcon from "../../components/elements/BlocIcon";
import type { ProductFilters } from "../../types/Product";

const parseFilters = (params: URLSearchParams): ProductFilters => {
    const numberValue = (key: string) => {
        const raw = params.get(key);
        const value = raw === null || raw === "" ? undefined : Number(raw);
        return value !== undefined && Number.isFinite(value) && value >= 0 ? value : undefined;
    };
    return {
        category: params.get("category") || "",
        minPrice: numberValue("minPrice"),
        maxPrice: numberValue("maxPrice"),
        inStock: params.get("inStock") === "true" ? true : undefined,
        availability: params.get("availability") || undefined,
        condition: params.get("condition") || undefined,
        minRating: numberValue("minRating"),
        shipping: params.get("shipping") || undefined,
        brand: params.getAll("brand"),
        sort: params.get("sort") || "default",
        order: params.get("order") === "asc" ? "asc" : "desc",
    };
};

const filterLabels = {
    category: "Category",
    minPrice: "Min. price",
    maxPrice: "Max. price",
    brand: "Brand",
    inStock: "In stock",
    availability: "Availability",
    condition: "Condition",
    minRating: "Minimum rating",
    shipping: "Shipping",
};

const Productlist = () => {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const { openSidebar, closeSidebar } = useSidebar();
    const query = searchParams.toString();
    const filters = useMemo(() => parseFilters(new URLSearchParams(query)), [query]);
    const { products, error, initialLoading, loadingMore, hasMore, loadMore, retry } =
        useProducts(filters);
    const loadMoreRef = useRef<HTMLDivElement | null>(null);
    const activeFilters = Object.fromEntries(
        Object.entries(filters).filter(
            ([key, value]) =>
                !["sort", "order"].includes(key) &&
                value !== undefined &&
                value !== "" &&
                value !== false &&
                (!Array.isArray(value) || value.length > 0)
        )
    );
    const activeCount = Object.values(activeFilters).reduce<number>(
        (count, value) => count + (Array.isArray(value) ? value.length : 1),
        0
    );
    // The current API paginates independently of its requested sort. Sort loaded results consistently.
    const displayedProducts = useMemo(() => {
        if (filters.sort === "default") return products;
        const direction = filters.order === "asc" ? 1 : -1;
        return [...products].sort((a, b) => {
            if (filters.sort === "product_name")
                return (
                    direction *
                    (a.product_name || a.name || "").localeCompare(b.product_name || b.name || "")
                );
            if (filters.sort === "price") return direction * (a.price - b.price);
            if (filters.sort === "rating") return direction * ((a.rating || 0) - (b.rating || 0));
            return 0;
        });
    }, [products, filters.sort, filters.order]);

    const updateUrl = (patch: Record<string, unknown>) => {
        const next = new URLSearchParams(query);
        next.delete("cursor");
        next.delete("page");
        Object.entries(patch).forEach(([key, value]) => {
            next.delete(key);
            if (Array.isArray(value)) value.forEach((item) => next.append(key, String(item)));
            else if (value !== undefined && value !== "" && value !== null)
                next.set(key, String(value));
        });
        const nextQuery = next.toString();
        if (nextQuery !== query)
            router.push(`${pathname}${nextQuery ? `?${nextQuery}` : ""}`, { scroll: false });
    };
    const clearAll = () => router.push(pathname, { scroll: false });

    useEffect(() => {
        const node = loadMoreRef.current;
        if (!node || initialLoading || loadingMore || !hasMore || error) return;
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting) loadMore();
            },
            { rootMargin: "100px", threshold: 0.3 }
        );
        observer.observe(node);
        return () => observer.disconnect();
    }, [hasMore, initialLoading, loadingMore, loadMore, error]);

    return (
        <div className="bloc-page bloc-shop">
            <SidebarLayer header="Refine your search">
                <p className="shop-filter-intro">Find the components that fit your next build.</p>
                <Sidebar value={filters} onChange={updateUrl} />
                <div className="shop-filter-actions">
                    <button type="button" onClick={clearAll} className="shop-reset-button">
                        Reset filters
                    </button>
                    <button
                        type="button"
                        onClick={closeSidebar}
                        className="bloc-button bloc-button-primary"
                    >
                        View components
                        <BlocIcon name="arrow" size={17} />
                    </button>
                </div>
            </SidebarLayer>
            <nav className="shop-breadcrumb bloc-container" aria-label="Breadcrumb">
                <Link href="/">Home</Link>
                <span aria-hidden="true">/</span>
                <span aria-current="page">Shop</span>
            </nav>
            <section className="shop-hero bloc-container" aria-labelledby="shop-heading">
                <div className="shop-hero-copy">
                    <p className="bloc-eyebrow">
                        <span className="bloc-status-dot" /> The BotBloc marketplace
                    </p>
                    <h1 id="shop-heading">
                        The right bloc.
                        <br />
                        <span>For your next big idea.</span>
                    </h1>
                    <p>
                        Explore modular robotics components. Find the parts that turn your next idea
                        into something real.
                    </p>
                    <Link href="/contact_us" className="bloc-text-link">
                        Need help choosing?
                        <BlocIcon name="arrow" size={17} />
                    </Link>
                </div>
                <div className="shop-hero-visual" aria-hidden="true">
                    <div className="shop-hero-orbit" />
                    <span className="shop-hero-block shop-hero-block-main">
                        <BlocIcon name="cube" size={58} />
                    </span>
                    <span className="shop-hero-block shop-hero-block-sensor">
                        <BlocIcon name="sensor" size={30} />
                    </span>
                    <span className="shop-hero-block shop-hero-block-motion">
                        <BlocIcon name="motion" size={30} />
                    </span>
                    <span className="shop-hero-caption">Find. Connect. Create.</span>
                </div>
            </section>
            <section
                className="shop-catalogue bloc-container"
                aria-labelledby="shop-results-heading"
            >
                <SubHeader
                    value={filters}
                    onChange={updateUrl}
                    fnc={openSidebar}
                    resultCount={products.length}
                    loading={initialLoading}
                    hasMore={hasMore}
                    activeCount={activeCount}
                />
                {activeCount > 0 && (
                    <div className="shop-active-filters">
                        <span className="shop-active-label">Your selection</span>
                        <FilterTag
                            filters={activeFilters}
                            filterLabels={filterLabels}
                            updateUrl={updateUrl}
                        />
                        <button type="button" className="shop-clear-all" onClick={clearAll}>
                            Clear all
                        </button>
                    </div>
                )}
                <div className="product_list" aria-busy={initialLoading || loadingMore}>
                    {initialLoading ? (
                        <>
                            <p className="shop-loading-message" role="status">
                                Finding your next building block…
                            </p>
                            <ul className="product_grid shop-loading-grid" aria-hidden="true">
                                {Array.from({ length: 8 }, (_, index) => (
                                    <li className="shop-loading-card" key={index}>
                                        <div />
                                        <span />
                                        <span />
                                    </li>
                                ))}
                            </ul>
                        </>
                    ) : error && products.length === 0 ? (
                        <div className="shop-empty-state" role="alert">
                            <span className="shop-state-icon">
                                <BlocIcon name="cube" size={28} />
                            </span>
                            <h2>The marketplace is taking a moment.</h2>
                            <p>We couldn’t load the components. Please try again shortly.</p>
                            <button
                                type="button"
                                className="bloc-button bloc-button-primary"
                                onClick={retry}
                            >
                                Try again
                                <BlocIcon name="arrow" size={17} />
                            </button>
                        </div>
                    ) : products.length === 0 ? (
                        <div className="shop-empty-state">
                            <span className="shop-state-icon">
                                <BlocIcon name="search" size={28} />
                            </span>
                            <h2>A different combination might fit.</h2>
                            <p>
                                No components match this selection. Try another category or clear
                                your filters.
                            </p>
                            <button
                                type="button"
                                className="bloc-button bloc-button-primary"
                                onClick={clearAll}
                            >
                                Explore all components
                                <BlocIcon name="arrow" size={17} />
                            </button>
                        </div>
                    ) : (
                        <ul className="product_grid" aria-label="Shop products">
                            {displayedProducts.map((product) => (
                                <li key={product.id} className="product_in_grid">
                                    <ProductCard product={product} />
                                </li>
                            ))}
                        </ul>
                    )}
                    <div className="shop-load-trigger" ref={loadMoreRef} aria-hidden="true" />
                    {!initialLoading && products.length > 0 && (
                        <div className="shop-pagination">
                            {error && (
                                <p role="alert">
                                    We couldn’t load more components. Your current selection is
                                    still here.
                                </p>
                            )}
                            {hasMore ? (
                                <button
                                    type="button"
                                    className="shop-load-more"
                                    onClick={loadMore}
                                    disabled={loadingMore}
                                >
                                    {loadingMore
                                        ? "Loading components…"
                                        : error
                                        ? "Try loading more"
                                        : "Load more components"}
                                    {!loadingMore && <BlocIcon name="plus" size={17} />}
                                </button>
                            ) : (
                                <p>
                                    <BlocIcon name="check" size={15} />
                                    You’ve reached the end of this selection.
                                </p>
                            )}
                            <span role="status">
                                {loadingMore
                                    ? "Loading more components…"
                                    : `${products.length} component${
                                          products.length === 1 ? "" : "s"
                                      } loaded`}
                            </span>
                        </div>
                    )}
                </div>
            </section>
            <div className="shop-suggestions">
                <Product_display theme="Suggestion" category={filters.category} />
            </div>
            <section className="shop-help bloc-container">
                <span className="shop-help-icon">
                    <BlocIcon name="tools" size={27} />
                </span>
                <div>
                    <p className="bloc-eyebrow">Build with a little guidance</p>
                    <h2>One question closer to your next build.</h2>
                    <p>Need help finding the right component? Let’s talk about your project.</p>
                </div>
                <Link href="/contact_us" className="bloc-button bloc-button-primary">
                    Talk to BotBloc
                    <BlocIcon name="arrow" size={17} />
                </Link>
            </section>
        </div>
    );
};

export default Productlist;
