import React from "react";
import Link from "next/link";
import BlocIcon from "../elements/BlocIcon";
import { categoryIcons } from "../../utils/productPresentation";

const CategoryLinks = () => (
    <nav className="bloc-categories bloc-container" aria-label="Shop by component category">
        <span className="bloc-categories-label">
            Start with
            <br />
            <strong>the right bloc.</strong>
        </span>
        <div className="bloc-category-links">
            {Object.entries(categoryIcons).map(([category, icon]) => (
                <Link href={`/productlist?category=${encodeURIComponent(category)}`} key={category}>
                    <BlocIcon name={icon} size={23} />
                    <span>{category}</span>
                </Link>
            ))}
        </div>
    </nav>
);

export default CategoryLinks;
