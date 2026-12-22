"use client";
import React, { useState } from "react";
import ProductVisual from "../elements/ProductVisual";
import BlocIcon from "../elements/BlocIcon";
import { getProductImages } from "../../utils/productPresentation";

const ProductGallery = ({ product }) => {
    const images = getProductImages(product.img);
    const [activeIndex, setActiveIndex] = useState(0);
    const name = product.product_name || product.name || "Robotics component";
    const move = (direction) =>
        setActiveIndex((index) => (index + direction + images.length) % images.length);

    return (
        <div className="bloc-gallery">
            <div className="bloc-gallery-stage">
                <span className="bloc-gallery-label">
                    <BlocIcon name="cube" size={16} /> BOTBLOC / COMPONENTS
                </span>
                <ProductVisual
                    image={images[activeIndex]}
                    name={name}
                    category={product.category}
                    priority
                />
                {images.length > 1 && (
                    <div className="bloc-gallery-controls">
                        <button
                            type="button"
                            onClick={() => move(-1)}
                            aria-label="Previous product image"
                        >
                            <BlocIcon
                                name="arrow"
                                size={18}
                                style={{ transform: "rotate(180deg)" }}
                            />
                        </button>
                        <span aria-live="polite">
                            {activeIndex + 1} / {images.length}
                        </span>
                        <button
                            type="button"
                            onClick={() => move(1)}
                            aria-label="Next product image"
                        >
                            <BlocIcon name="arrow" size={18} />
                        </button>
                    </div>
                )}
            </div>
            {images.length > 1 && (
                <div className="bloc-gallery-thumbnails" aria-label="Product images">
                    {images.map((src, index) => (
                        <button
                            key={src}
                            type="button"
                            aria-label={`View product image ${index + 1}`}
                            aria-pressed={index === activeIndex}
                            onClick={() => setActiveIndex(index)}
                        >
                            <ProductVisual
                                image={src}
                                name={`${name}, view ${index + 1}`}
                                category={product.category}
                            />
                        </button>
                    ))}
                </div>
            )}
            <div className="bloc-gallery-footnote">
                <BlocIcon name="cube" size={18} />
                <span>One component. A world of possibilities.</span>
                <span>{product.id}</span>
            </div>
        </div>
    );
};

export default ProductGallery;
