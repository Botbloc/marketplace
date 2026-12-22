
import type { ConfirmationButtonProps } from "../../types/Components";

/** Applies the shared confirmation button style and optional colour variant. */
const ConfirmationButton = ({fnc ,type, text , className, name, disabled, color } : ConfirmationButtonProps) => {
    const colorClass = {
        primary: "btn-primary",
        danger: "btn-danger",
        success: "btn-success",
        neutral: "btn-neutral",
    }[color];
    return (
        <div className="confirmation_button">
            <button type={type} onClick={fnc} className={`${className} ${colorClass}`} disabled={disabled}>
                {text}
            </button>
        </div>
    )
}
export default ConfirmationButton;
