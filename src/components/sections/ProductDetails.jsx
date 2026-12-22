"use client";
import React, { useState } from "react";
import Link from "next/link";
import BlocIcon from "../elements/BlocIcon";

const tabs = ["Overview", "Specifications", "Delivery & compatibility", "Reviews"];
const shippingLabels = {
    uk: "United Kingdom",
    hk: "Hong Kong",
    eu: "European Union",
    us: "United States",
    international: "International",
    domestic: "Domestic",
};

const ProductDetails = ({ product }) => {
    const [activeTab, setActiveTab] = useState(0);
    const specs = Object.entries(product.specs || {});
    const reviews = Object.entries(product.review || {})
        .map(([id, review]) => ({ id, ...review }))
        .filter((review) => typeof review.remark === "string" && review.remark.trim());

    const onTabKeyDown = (event, index) => {
        let next;
        if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
        if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
        if (event.key === "Home") next = 0;
        if (event.key === "End") next = tabs.length - 1;
        if (next === undefined) return;
        event.preventDefault();
        setActiveTab(next);
        document.getElementById(`product-tab-${next}`)?.focus();
    };

    return (
        <section className="bloc-product-details" aria-label="Product details">
            <div className="bloc-detail-tabs" role="tablist" aria-label="Product information">
                {tabs.map((tab, index) => (
                    <button
                        type="button"
                        key={tab}
                        id={`product-tab-${index}`}
                        role="tab"
                        aria-selected={activeTab === index}
                        aria-controls="product-detail-panel"
                        tabIndex={activeTab === index ? 0 : -1}
                        onKeyDown={(event) => onTabKeyDown(event, index)}
                        onClick={() => setActiveTab(index)}
                    >
                        {tab}
                    </button>
                ))}
            </div>
            <div
                className="bloc-detail-panel"
                role="tabpanel"
                id="product-detail-panel"
                aria-labelledby={`product-tab-${activeTab}`}
                tabIndex={0}
            >
                {activeTab === 0 && (
                    <div className="bloc-overview-grid">
                        <div>
                            <p className="bloc-eyebrow">The details that matter</p>
                            <h2>Meet your next building block.</h2>
                            <p>
                                {product.description ||
                                    "Explore the specifications to find out whether this component fits your project."}
                            </p>
                        </div>
                        <aside className="bloc-project-note">
                            <BlocIcon name="tools" size={24} />
                            <h3>Make it work for your project.</h3>
                            <p>
                                Check the specifications and compatibility before adding this
                                component to your build.
                            </p>
                            <Link href="/contact_us" className="bloc-text-link">
                                Talk to BotBloc
                                <BlocIcon name="arrow" size={16} />
                            </Link>
                        </aside>
                    </div>
                )}
                {activeTab === 1 && (
                    <>
                        <h2>Technical specifications</h2>
                        {specs.length ? (
                            <dl className="bloc-spec-list">
                                {specs.map(([key, value]) => (
                                    <div key={key}>
                                        <dt>{key}</dt>
                                        <dd>{String(value)}</dd>
                                    </div>
                                ))}
                            </dl>
                        ) : (
                            <p>
                                Specifications haven’t been added yet. Contact us for the technical
                                details you need.
                            </p>
                        )}
                    </>
                )}
                {activeTab === 2 && (
                    <div className="bloc-overview-grid">
                        <div>
                            <h2>Delivery information</h2>
                            <p>
                                {product.delivery_status ||
                                    "Delivery timing will be confirmed with your order."}
                            </p>
                            {product.shipping?.length > 0 && (
                                <p>
                                    Shipping regions:{" "}
                                    {product.shipping
                                        .map(
                                            (region) =>
                                                shippingLabels[region.toLowerCase()] || region
                                        )
                                        .join(", ")}
                                    .
                                </p>
                            )}
                        </div>
                        <div>
                            <h2>Check your setup</h2>
                            <p>
                                Review dimensions, power requirements, and connections in the
                                specifications. Need help confirming a fit?
                            </p>
                            <Link href="/contact_us" className="bloc-text-link">
                                Ask about compatibility
                                <BlocIcon name="arrow" size={16} />
                            </Link>
                        </div>
                    </div>
                )}
                {activeTab === 3 && (
                    <>
                        <h2>Customer reviews</h2>
                        {reviews.length ? (
                            <div className="bloc-review-list">
                                {reviews.map((review) => (
                                    <article key={review.id}>
                                        {Number.isFinite(review.stars) && (
                                            <span className="bloc-rating">
                                                ★ {Math.min(5, Math.max(0, review.stars))} / 5
                                            </span>
                                        )}
                                        <p>{review.remark}</p>
                                    </article>
                                ))}
                            </div>
                        ) : (
                            <p>No written reviews yet.</p>
                        )}
                    </>
                )}
            </div>
        </section>
    );
};

export default ProductDetails;
