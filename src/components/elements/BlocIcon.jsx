import React from "react";

const paths = {
    cart: (
        <>
            <path d="M3 3h2l3 12h11l2-8H6" />
            <circle cx="9" cy="20" r="1" />
            <circle cx="18" cy="20" r="1" />
        </>
    ),
    user: (
        <>
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
        </>
    ),
    close: <path d="m6 6 12 12M6 18 18 6" />,
    filter: <path d="M4 7h9m4 0h3M4 17h3m4 0h9M13 4v6M7 14v6" />,
    search: (
        <>
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m16 16 5 5" />
        </>
    ),
    arrow: <path d="M4 12h15M13 5l7 7-7 7" />,
    diagonal: <path d="M5 19 19 5M5 5h14v14" />,
    cube: <path d="m12 3 9 5-9 5-9-5 9-5ZM3 8v9l9 5 9-5V8M12 13v9" />,
    chip: (
        <>
            <rect x="6" y="6" width="12" height="12" rx="2" />
            <path d="M9 1v5m6-5v5M9 18v5m6-5v5M1 9h5m-5 6h5M18 9h5m-5 6h5" />
            <rect x="10" y="10" width="4" height="4" rx="1" />
        </>
    ),
    motion: <path d="m14 3-9 11h7l-2 7 9-11h-7l2-7Z" />,
    sensor: (
        <>
            <circle cx="12" cy="12" r="3" />
            <path d="M5.6 5.6a9 9 0 0 0 0 12.8m12.8-12.8a9 9 0 0 1 0 12.8M8.5 8.5a5 5 0 0 0 0 7m7-7a5 5 0 0 1 0 7" />
        </>
    ),
    grip: <path d="M9 3v5l-4 4v7h4v-5l3-3 3 3v5h4v-7l-4-4V3M9 5h6" />,
    grid: (
        <>
            {[3, 14].flatMap((x) =>
                [3, 14].map((y) => (
                    <rect key={`${x}-${y}`} x={x} y={y} width="7" height="7" rx="1.5" />
                ))
            )}
        </>
    ),
    tools: <path d="m14 6 4 4M3 21l9-9m1-8a6 6 0 0 0-1 8 6 6 0 0 0 8-1l-5-1-1-5Z" />,
    check: <path d="m5 12 4 4L19 6" />,
    truck: (
        <>
            <path d="M3 5h11v12H3V5Zm11 5h4l3 4v3h-7" />
            <circle cx="7" cy="18" r="2" />
            <circle cx="18" cy="18" r="2" />
        </>
    ),
    bag: (
        <>
            <path d="M5 7h14l1 14H4L5 7Z" />
            <path d="M9 8V6a3 3 0 0 1 6 0v2" />
        </>
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    minus: <path d="M5 12h14" />,
};

const BlocIcon = ({ name = "cube", size = 24, ...props }) => (
    <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        {...props}
    >
        {paths[name] || paths.cube}
    </svg>
);

export default BlocIcon;
