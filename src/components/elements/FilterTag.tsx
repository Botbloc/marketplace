"use client";
import React from "react";
import BlocIcon from "./BlocIcon";

type FilterTagProps = {
    filters: Record<string, unknown>;
    filterLabels: Record<string, string>;
    updateUrl: (patch: Record<string, unknown>) => void;
};

const valueLabels: Record<string, string> = {
    in_stock: "In stock",
    preorder: "Preorder",
    out_of_stock: "Out of stock",
    new: "New",
    refurbished: "Refurbished",
    used_like_new: "Used, like new",
    used_good: "Used, good",
    uk: "United Kingdom",
    eu: "European Union",
    us: "United States",
    domestic: "Domestic",
    international: "International",
};

const FilterTag = ({ filters, filterLabels, updateUrl }: FilterTagProps) => (
    <>
        {Object.entries(filters)
            .filter(
                ([key, value]) =>
                    !["page", "sort", "cursor"].includes(key) &&
                    value !== undefined &&
                    value !== null &&
                    value !== "" &&
                    value !== false
            )
            .flatMap(([key, value]) =>
                (Array.isArray(value) ? value : [value]).map((item) => {
                    const label = filterLabels[key] || key;
                    const displayValue = valueLabels[String(item)] || String(item);
                    return (
                        <button
                            type="button"
                            key={`${key}-${item}`}
                            className="tag"
                            aria-label={`Remove ${label}: ${displayValue}`}
                            onClick={() =>
                                updateUrl({
                                    [key]: Array.isArray(value)
                                        ? value.filter((entry) => entry !== item)
                                        : undefined,
                                })
                            }
                        >
                            <span>{item === true ? label : `${label}: ${displayValue}`}</span>
                            <BlocIcon name="close" size={13} />
                        </button>
                    );
                })
            )}
    </>
);

export default FilterTag;
