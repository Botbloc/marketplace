import React, { useRef } from "react";

const Carousel_indicator = ({ item_list, activeIndex = 0, onSelect, labels = [] }) => {
    const buttonRefs = useRef([]);

    const onKeyDown = (event, index) => {
        let next;
        if (event.key === "ArrowRight") next = Math.min(index + 1, item_list.length - 1);
        if (event.key === "ArrowLeft") next = Math.max(index - 1, 0);
        if (event.key === "Home") next = 0;
        if (event.key === "End") next = item_list.length - 1;
        if (next === undefined) return;
        event.preventDefault();
        onSelect?.(next);
        buttonRefs.current[next]?.focus();
    };

    return (
        <div className="carousel_indicator" role="group" aria-label="Choose a ranked product">
            {item_list.map((visible, index) => (
                <button
                    type="button"
                    key={index}
                    ref={(element) => {
                        buttonRefs.current[index] = element;
                    }}
                    className={`dot${index === activeIndex ? " active" : ""}${
                        visible ? " is-visible" : ""
                    }`}
                    aria-label={`Go to product ${index + 1}${
                        labels[index] ? `: ${labels[index]}` : ""
                    }`}
                    aria-current={index === activeIndex ? "true" : undefined}
                    onClick={() => onSelect?.(index)}
                    onKeyDown={(event) => onKeyDown(event, index)}
                >
                    <span className="dot-mark" />
                </button>
            ))}
        </div>
    );
};

export default Carousel_indicator;
