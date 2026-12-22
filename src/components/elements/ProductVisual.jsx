"use client";
import React, { useState } from "react";
import Image from "next/image";
import BlocIcon from "./BlocIcon";
import { categoryIcons, getProductImages } from "../../utils/productPresentation";

const ProductVisual = ({ image, name, category, priority = false }) => {
    const src = getProductImages(image)[0];
    const [failedSrc, setFailedSrc] = useState(null);

    return (
        <div className={`bloc-product-visual${src && failedSrc !== src ? " has-image" : ""}`}>
            {src && failedSrc !== src ? (
                <Image
                    src={src}
                    alt={name || category || "Robotics component"}
                    fill
                    sizes="(max-width: 800px) 100vw, 50vw"
                    priority={priority}
                    onError={() => setFailedSrc(src)}
                />
            ) : (
                <div
                    className="bloc-component-art"
                    role="img"
                    aria-label={`${category || "Component"}: product image coming soon`}
                >
                    <span className="bloc-art-orbit" />
                    <span className="bloc-art-core">
                        <BlocIcon name={categoryIcons[category] || "cube"} size={64} />
                    </span>
                    <span className="bloc-art-caption">{category || "Robotics component"}</span>
                    <span className="bloc-art-note">Image coming soon</span>
                </div>
            )}
        </div>
    );
};

export default ProductVisual;
