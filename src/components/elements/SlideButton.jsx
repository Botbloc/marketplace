import React from "react";
import BlocIcon from "./BlocIcon";

const SlideButton = ({ dir, onClick, disabled = false }) => (
    <button
        type="button"
        className={dir === "left" ? "left_button" : "right_button"}
        onClick={onClick}
        disabled={disabled}
        aria-label={dir === "left" ? "Previous products" : "Next products"}
    >
        <BlocIcon
            name="arrow"
            size={19}
            style={dir === "left" ? { transform: "rotate(180deg)" } : undefined}
        />
    </button>
);

export default SlideButton;
