import React from "react";
import Link from "next/link";
import BlocIcon from "./BlocIcon";

const SectionHeading = ({ eyebrow, title, description, href, linkText = "Explore all" }) => (
    <div className="bloc-section-heading">
        <div>
            {eyebrow && <p className="bloc-eyebrow">{eyebrow}</p>}
            <h2>{title}</h2>
            {description && <p className="bloc-section-description">{description}</p>}
        </div>
        {href && (
            <Link href={href} className="bloc-text-link">
                {linkText}
                <BlocIcon name="arrow" size={18} />
            </Link>
        )}
    </div>
);

export default SectionHeading;
