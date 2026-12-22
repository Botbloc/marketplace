// Keep storefront presentation independent from product requests and cart state.
export const categoryIcons = {
    "R-cores": "chip",
    Actuators: "motion",
    "End effectors": "grip",
    Sensors: "sensor",
    applications: "grid",
    accessories: "tools",
};

export const getProductImages = (image) => {
    const images = Array.isArray(image) ? image : [image];
    return [
        ...new Set(
            images
                .map((item) => (typeof item === "string" ? item : item?.src))
                .filter((src) => src && !/\b(?:landscape-placeholder|placeholder)\b/i.test(src))
        ),
    ];
};

export const formatProductPrice = (price, currency = "$") => {
    if (price === undefined || price === null || price === "" || !Number.isFinite(Number(price)))
        return "Price on request";
    if (/^[A-Z]{3}$/.test(currency)) {
        try {
            return new Intl.NumberFormat("en-GB", { style: "currency", currency }).format(
                Number(price)
            );
        } catch {
            /* Fall back to the supplied currency label. */
        }
    }
    return `${currency}${Number(price).toLocaleString("en-GB", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
};
