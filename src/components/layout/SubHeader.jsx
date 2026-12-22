"use client";
import React from "react";
import BlocIcon from "../elements/BlocIcon";
import { categoryIcons } from "../../utils/productPresentation";

const sortOptions = [
    ["default:desc", "Recommended"],
    ["price:asc", "Price: low to high"],
    ["price:desc", "Price: high to low"],
    ["rating:desc", "Highest rated"],
    ["product_name:asc", "Name: A to Z"],
];

const SubHeader = ({
    value,
    onChange,
    fnc,
    resultCount = 0,
    loading = false,
    hasMore = false,
    activeCount = 0,
}) => (
    <div className="subHeader">
        <nav aria-label="Shop categories">
            <ul className="subHeader-nav">
                <li>
                    <button
                        type="button"
                        aria-pressed={!value.category}
                        onClick={() => onChange({ category: undefined })}
                    >
                        <BlocIcon name="grid" size={18} />
                        All components
                    </button>
                </li>
                {Object.entries(categoryIcons).map(([category, icon]) => (
                    <li key={category}>
                        <button
                            type="button"
                            aria-pressed={value.category?.toLowerCase() === category.toLowerCase()}
                            onClick={() => onChange({ category })}
                        >
                            <BlocIcon name={icon} size={18} />
                            {category}
                        </button>
                    </li>
                ))}
            </ul>
        </nav>
        <div className="subHeader-toolbar">
            <div className="subHeader-results">
                <h2 id="shop-results-heading">{value.category || "All components"}</h2>
                <p role="status">
                    {loading
                        ? "Finding your building blocks…"
                        : `${resultCount} component${resultCount === 1 ? "" : "s"}${
                              hasMore ? " loaded" : ""
                          }`}
                </p>
            </div>
            <div className="subHeader-tools">
                <button
                    type="button"
                    className="filter_btn"
                    onClick={() => fnc()}
                    aria-haspopup="dialog"
                >
                    <BlocIcon name="filter" size={18} />
                    Filters{activeCount > 0 && <span className="filter_count">{activeCount}</span>}
                </button>
                <label className="sort-control" htmlFor="shop-sort">
                    <span>Sort loaded</span>
                    <select
                        id="shop-sort"
                        aria-label="Sort loaded components"
                        value={`${value.sort || "default"}:${value.order || "desc"}`}
                        onChange={(event) => {
                            const [sort, order] = event.target.value.split(":");
                            onChange({ sort, order });
                        }}
                    >
                        {sortOptions.map(([key, label]) => (
                            <option value={key} key={key}>
                                {label}
                            </option>
                        ))}
                    </select>
                </label>
            </div>
        </div>
    </div>
);

export default SubHeader;
