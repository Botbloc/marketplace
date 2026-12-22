"use client";
import PriceRangeSlider from "../elements/PriceRangeSlider.jsx";
import Accordion from "../elements/Accordion.jsx";
import RadioButtonList from "../elements/RadioButtonList.jsx";

const AVAILABILITY_OPTIONS = [
    { label: "Any", value: undefined },
    { label: "In Stock", value: "in_stock" },
    { label: "Pre-order", value: "preorder" },
    { label: "Out of Stock", value: "out_of_stock" },
];

const CONDITION_OPTIONS = [
    { label: "Any", value: undefined },
    { label: "New", value: "new" },
    { label: "Refurbished", value: "refurbished" },
    { label: "Used — Like New", value: "used_like_new" },
    { label: "Used — Good", value: "used_good" },
];

const SHIPPING_OPTIONS = [
    { label: "Any", value: undefined },
    { label: "Domestic", value: "domestic" },
    { label: "International", value: "international" },
    { label: "UK Only", value: "uk" },
    { label: "EU", value: "eu" },
    { label: "US", value: "us" },
];

export default function Product_Filter({ value, onChange }) {
    return (
        <aside className="Product_filter" aria-label="Product filters">
            <Accordion title="Price range" defaultOpen>
                <PriceRangeSlider
                    min={0}
                    max={2000}
                    step={10}
                    valueMin={value.minPrice ?? 0}
                    valueMax={value.maxPrice ?? 2000}
                    funcMin={(price) => onChange({ minPrice: price === 0 ? undefined : price })}
                    funcMax={(price) => onChange({ maxPrice: price === 2000 ? undefined : price })}
                />
            </Accordion>
            <Accordion title="Availability">
                <RadioButtonList
                    value={value.availability ?? ""}
                    onChange={(availability) =>
                        onChange({ availability: availability || undefined })
                    }
                    options={AVAILABILITY_OPTIONS}
                    name="availability"
                />
            </Accordion>
            <Accordion title="Condition">
                <RadioButtonList
                    value={value.condition ?? ""}
                    onChange={(condition) => onChange({ condition: condition || undefined })}
                    options={CONDITION_OPTIONS}
                    name="condition"
                />
            </Accordion>
            <Accordion title="Minimum rating">
                <div className="shop-rating-options" role="group" aria-label="Minimum rating">
                    {[1, 2, 3, 4, 5].map((rating) => (
                        <button
                            type="button"
                            key={rating}
                            aria-label={`${rating} star${rating > 1 ? "s" : ""} and up`}
                            aria-pressed={value.minRating === rating}
                            onClick={() =>
                                onChange({
                                    minRating: value.minRating === rating ? undefined : rating,
                                })
                            }
                            className={(value.minRating ?? 0) >= rating ? "selected" : ""}
                        >
                            ★
                        </button>
                    ))}
                    {value.minRating && (
                        <button
                            type="button"
                            className="shop-rating-clear"
                            onClick={() => onChange({ minRating: undefined })}
                        >
                            Clear rating
                        </button>
                    )}
                </div>
            </Accordion>
            <Accordion title="Shipping region">
                <RadioButtonList
                    value={value.shipping ?? ""}
                    onChange={(shipping) => onChange({ shipping: shipping || undefined })}
                    options={SHIPPING_OPTIONS}
                    name="shipping"
                />
            </Accordion>
        </aside>
    );
}
