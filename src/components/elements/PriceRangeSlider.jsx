"use client";
import React from "react";

const PriceRangeSlider = ({
    min = 0,
    max = 2000,
    step = 10,
    funcMin,
    funcMax,
    valueMin = min,
    valueMax = max,
}) => {
    const minVal = Math.max(min, Math.min(Number(valueMin ?? min), max - step));
    const maxVal = Math.max(minVal + step, Math.min(Number(valueMax ?? max), max));
    const getPercent = (value) => ((value - min) / (max - min)) * 100;
    const minPercent = getPercent(minVal);
    const maxPercent = getPercent(maxVal);

    return (
        <div className="price-range">
            <div className="price-range__values">
                <span>{minVal.toLocaleString("en-GB")}</span>
                <span>{maxVal.toLocaleString("en-GB")}</span>
            </div>
            <div className="price-range__slider">
                <div className="price-range__track" />
                <div
                    className="price-range__range"
                    style={{ left: `${minPercent}%`, width: `${maxPercent - minPercent}%` }}
                />
                <input
                    type="range"
                    aria-label="Minimum price"
                    min={min}
                    max={max}
                    step={step}
                    value={minVal}
                    onChange={(event) =>
                        funcMin(Math.min(Number(event.target.value), maxVal - step))
                    }
                    className="price-range__input price-range__input--min"
                />
                <input
                    type="range"
                    aria-label="Maximum price"
                    min={min}
                    max={max}
                    step={step}
                    value={maxVal}
                    onChange={(event) =>
                        funcMax(Math.max(Number(event.target.value), minVal + step))
                    }
                    className="price-range__input price-range__input--max"
                />
            </div>
        </div>
    );
};

export default PriceRangeSlider;
