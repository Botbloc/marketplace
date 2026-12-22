"use client";
import React, { useCallback, useContext, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import Logo from "./partials/Logo";
import CartContext from "../../global_quantity/CartContext";
import AuthContext from "../../global_quantity/AuthContext";
import { useProfile } from "../../global_quantity/ProfileContext";
import BlocIcon from "../elements/BlocIcon";

// Retain the original main sections; menu destinations use pages already in the app.
const NAV = [
    { id: "r-cores", label: "R-Cores", href: "/r-cores" },
    { id: "components", label: "Components", href: "/productlist" },
    { id: "apps", label: "Apps", href: "/productlist?category=applications" },
    {
        id: "business",
        label: "Business",
        eyebrow: "For businesses",
        title: "Put robotics to work.",
        description: "Find a starting point for your next step in automation.",
        children: [
            {
                label: "Use cases",
                href: "/uses_cases",
                description: "Explore what robotics can do for your workflow.",
            },
            {
                label: "Book a demo",
                href: "/contact_us",
                description: "Talk to us about your business and your next idea.",
            },
        ],
    },
    {
        id: "developers",
        label: "Developers",
        eyebrow: "For creators",
        title: "Build your next possibility.",
        description: "Find your place in the BotBloc ecosystem.",
        children: [
            {
                label: "Develop and sell",
                href: "/selling-with-us",
                description: "Bring your components to the marketplace.",
            },
            {
                label: "Explore components",
                href: "/productlist",
                description: "Find the building blocks for your next project.",
            },
            {
                label: "Talk to the team",
                href: "/contact_us",
                description: "Start a conversation about your build.",
            },
        ],
    },
    {
        id: "about",
        label: "About",
        eyebrow: "Meet BotBloc",
        title: "Get to know the idea.",
        description: "The people and possibilities behind BotBloc.",
        children: [
            {
                label: "About us",
                href: "/about",
                description: "Discover the vision behind BotBloc.",
            },
            {
                label: "Investors",
                href: "/investors",
                description: "Explore the opportunity ahead.",
            },
            {
                label: "Contact us",
                href: "/contact_us",
                description: "Find the right way to get in touch.",
            },
        ],
    },
    { id: "shop", label: "Shop", href: "/productlist" },
];

const activeSection = (pathname) => {
    if (pathname.startsWith("/product") || pathname === "/cart") return "shop";
    if (pathname === "/r-cores") return "r-cores";
    if (pathname === "/uses_cases") return "business";
    if (pathname === "/selling-with-us") return "developers";
    if (["/about", "/investors", "/contact_us"].includes(pathname)) return "about";
    return null;
};

export default function Header({ className = "", hideSignin = false, navPosition = "" }) {
    const [open, setOpen] = useState(false);
    const [openDropdown, setOpenDropdown] = useState(null);
    const [isMobile, setIsMobile] = useState(false);
    const [show, setShow] = useState(true);
    const [failedProfileImage, setFailedProfileImage] = useState(null);
    const headerRef = useRef(null);
    const toggleRef = useRef(null);
    const navRef = useRef(null);
    const triggerRefs = useRef({});
    const menuRefs = useRef({});
    const pathname = usePathname();
    const { cart } = useContext(CartContext);
    const { auth_in_context, userData, appReady } = useContext(AuthContext);
    const { openProfile } = useProfile();
    const currentSection = activeSection(pathname);
    const cartCount = cart?.length || 0;
    const profileImage =
        typeof userData?.profile_picture === "string"
            ? userData.profile_picture
            : userData?.profile_picture?.src;
    const initials = (userData?.username || userData?.name || "Account")
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase();

    const closeAll = useCallback(() => {
        setOpen(false);
        setOpenDropdown(null);
    }, []);
    const onNavigate = (event) => {
        closeAll();
        if (event.detail > 0) event.target.closest("a")?.blur();
    };

    useEffect(() => {
        closeAll();
        setShow(true);
    }, [pathname, closeAll]);

    useEffect(() => {
        const media = window.matchMedia("(max-width: 960px)");
        const update = () => {
            setIsMobile(media.matches);
            closeAll();
            setShow(true);
        };
        update();
        media.addEventListener("change", update);
        return () => media.removeEventListener("change", update);
    }, [closeAll]);

    useEffect(() => {
        let lastY = window.scrollY;
        let frame = null;
        const onScroll = () => {
            if (frame !== null) return;
            frame = window.requestAnimationFrame(() => {
                const currentY = window.scrollY;
                if (currentY < 10 || Math.abs(currentY - lastY) > 6)
                    setShow(currentY < 10 || currentY < lastY);
                lastY = currentY;
                frame = null;
            });
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => {
            window.removeEventListener("scroll", onScroll);
            if (frame !== null) window.cancelAnimationFrame(frame);
        };
    }, []);

    useEffect(() => {
        const onOutsideClick = (event) => {
            if (!headerRef.current?.contains(event.target)) setOpenDropdown(null);
        };
        const onEscape = (event) => {
            if (event.key !== "Escape") return;
            if (openDropdown !== null) {
                event.preventDefault();
                setOpenDropdown(null);
                triggerRefs.current[openDropdown]?.focus({ preventScroll: true });
            } else if (open) {
                event.preventDefault();
                closeAll();
                toggleRef.current?.focus({ preventScroll: true });
            }
        };
        document.addEventListener("pointerdown", onOutsideClick);
        document.addEventListener("keydown", onEscape);
        return () => {
            document.removeEventListener("pointerdown", onOutsideClick);
            document.removeEventListener("keydown", onEscape);
        };
    }, [open, openDropdown, closeAll]);

    useEffect(() => {
        if (!open || !isMobile) return;
        const toggleButton = toggleRef.current;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        const frame = window.requestAnimationFrame(() =>
            navRef.current?.querySelector(".header-nav-link")?.focus({ preventScroll: true })
        );
        const trapFocus = (event) => {
            if (event.key !== "Tab") return;
            const items = Array.from(
                headerRef.current?.querySelectorAll("a[href], button:not([disabled])") || []
            ).filter(
                (item) =>
                    !item.closest("[inert]") &&
                    getComputedStyle(item).visibility !== "hidden" &&
                    item.getClientRects().length > 0
            );
            const first = items[0];
            const last = items[items.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last?.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first?.focus();
            }
        };
        document.addEventListener("keydown", trapFocus);
        return () => {
            window.cancelAnimationFrame(frame);
            document.body.style.overflow = previousOverflow;
            document.removeEventListener("keydown", trapFocus);
            if (toggleButton?.isConnected) toggleButton.focus({ preventScroll: true });
        };
    }, [open, isMobile]);

    const openMenuFromKeyboard = (event, id) => {
        if (!["ArrowDown", "ArrowUp"].includes(event.key)) return;
        event.preventDefault();
        setOpenDropdown(id);
        setShow(true);
        window.requestAnimationFrame(() => {
            const links = menuRefs.current[id]?.querySelectorAll("a[href]");
            (event.key === "ArrowUp" ? links?.[links.length - 1] : links?.[0])?.focus();
        });
    };
    const onMenuKeyDown = (event) => {
        const links = Array.from(event.currentTarget.querySelectorAll("a[href]"));
        const index = links.indexOf(document.activeElement);
        let next;
        if (event.key === "ArrowDown") next = (index + 1) % links.length;
        if (event.key === "ArrowUp") next = (index - 1 + links.length) % links.length;
        if (event.key === "Home") next = 0;
        if (event.key === "End") next = links.length - 1;
        if (next === undefined) return;
        event.preventDefault();
        links[next]?.focus();
    };

    const headerClasses = [
        "site-header",
        className,
        show ? "visible" : "hidden",
        open || openDropdown !== null ? "force-visible" : "",
    ]
        .filter(Boolean)
        .join(" ");

    return (
        <header
            ref={headerRef}
            className={headerClasses}
            data-nav-position={navPosition || undefined}
            onPointerLeave={(event) => {
                if (!isMobile && event.pointerType === "mouse") setOpenDropdown(null);
            }}
            onBlur={(event) => {
                if (
                    !(event.relatedTarget instanceof Node) ||
                    !event.currentTarget.contains(event.relatedTarget)
                )
                    setOpenDropdown(null);
            }}
        >
            <div className="site-header-inner">
                <Logo onClick={onNavigate} />
                <button
                    ref={toggleRef}
                    type="button"
                    className="header-nav-toggle"
                    aria-label={open ? "Close navigation" : "Open navigation"}
                    aria-expanded={open}
                    aria-controls="site-nav"
                    onClick={() => {
                        setOpen((value) => !value);
                        setOpenDropdown(null);
                        setShow(true);
                    }}
                >
                    <span className="hamburger" />
                </button>
                <nav
                    id="site-nav"
                    ref={navRef}
                    className={`header-nav${open ? " is-active" : ""}`}
                    aria-label="Main navigation"
                    inert={isMobile && !open}
                >
                    <div className="header-nav-inner">
                        <ul className="header-nav-left">
                            {NAV.map((item) => {
                                const expanded = openDropdown === item.id;
                                const active = currentSection === item.id;
                                return (
                                    <li
                                        key={item.id}
                                        className={item.children ? "dropdown" : "header_item"}
                                        onFocus={() => {
                                            if (!isMobile && openDropdown !== item.id) setOpenDropdown(null);
                                        }}
                                        onPointerEnter={(event) => {
                                            if (!isMobile && event.pointerType === "mouse") {
                                                setOpenDropdown(item.children ? item.id : null);
                                                setShow(true);
                                            }
                                        }}
                                    >
                                        {item.children ? (
                                            <>
                                                <button
                                                    ref={(element) => {
                                                        triggerRefs.current[item.id] = element;
                                                    }}
                                                    type="button"
                                                    className={`header-nav-link${
                                                        active ? " is-current" : ""
                                                    }`}
                                                    data-label={item.label}
                                                    aria-expanded={expanded}
                                                    aria-controls={`header-menu-${item.id}`}
                                                    onKeyDown={(event) =>
                                                        openMenuFromKeyboard(event, item.id)
                                                    }
                                                    onClick={(event) => {
                                                        setOpenDropdown((current) =>
                                                            isMobile || event.detail === 0
                                                                ? current === item.id
                                                                    ? null
                                                                    : item.id
                                                                : item.id
                                                        );
                                                        setShow(true);
                                                    }}
                                                >
                                                    <span className="nav-label">{item.label}</span>
                                                    <span
                                                        className="nav-chevron"
                                                        aria-hidden="true"
                                                    />
                                                </button>
                                                <div
                                                    id={`header-menu-${item.id}`}
                                                    ref={(element) => {
                                                        menuRefs.current[item.id] = element;
                                                    }}
                                                    className={`dropdown-menu${
                                                        expanded ? " is-open" : ""
                                                    }`}
                                                    aria-hidden={!expanded}
                                                    inert={!expanded}
                                                    onKeyDown={onMenuKeyDown}
                                                >
                                                    <div className="header-dropdown-inner">
                                                        <div className="header-dropdown-intro">
                                                            <p>{item.eyebrow}</p>
                                                            <h2>{item.title}</h2>
                                                            <span>{item.description}</span>
                                                        </div>
                                                        <ul className="header-dropdown-links">
                                                            {item.children.map((sub) => (
                                                                <li key={sub.href}>
                                                                    <Link
                                                                        href={sub.href}
                                                                        onClick={onNavigate}
                                                                        aria-current={
                                                                            pathname === sub.href
                                                                                ? "page"
                                                                                : undefined
                                                                        }
                                                                    >
                                                                        <span className="dropdown-link-heading">
                                                                            <span>{sub.label}</span>
                                                                            <BlocIcon
                                                                                name="diagonal"
                                                                                size={17}
                                                                            />
                                                                        </span>
                                                                        <span className="dropdown-link-description">
                                                                            {sub.description}
                                                                        </span>
                                                                    </Link>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                </div>
                                            </>
                                        ) : (
                                            <Link
                                                href={item.href}
                                                onClick={onNavigate}
                                                className={`header-nav-link${
                                                    active ? " is-current" : ""
                                                }`}
                                                data-label={item.label}
                                                aria-current={active ? "page" : undefined}
                                            >
                                                <span className="nav-label">{item.label}</span>
                                            </Link>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                        {!hideSignin && (
                            <ul className="header-nav-right" aria-label="Account navigation">
                                <li className="shopping_cart">
                                    <Link
                                        href="/cart"
                                        onClick={onNavigate}
                                        className="header-action"
                                        aria-label={`View cart${
                                            cartCount
                                                ? `, ${cartCount} product${
                                                      cartCount === 1 ? "" : "s"
                                                  }`
                                                : ""
                                        }`}
                                    >
                                        <BlocIcon name="cart" size={23} />
                                        <span className="header-action-label">Cart</span>
                                        {cartCount > 0 && (
                                            <span className="cart-count" aria-hidden="true">
                                                {cartCount > 99 ? "99+" : cartCount}
                                            </span>
                                        )}
                                    </Link>
                                </li>
                                <li>
                                    {!appReady ? (
                                        <span
                                            className="header-account-placeholder"
                                            aria-hidden="true"
                                        />
                                    ) : auth_in_context.isLoggedIn ? (
                                        <button
                                            type="button"
                                            className="header-action button_1"
                                            onClick={() => {
                                                closeAll();
                                                openProfile();
                                            }}
                                            aria-label="Open account menu"
                                        >
                                            <span className="header-avatar">
                                                {profileImage &&
                                                failedProfileImage !== profileImage ? (
                                                    <Image
                                                        src={profileImage}
                                                        alt=""
                                                        fill
                                                        sizes="44px"
                                                        onError={() =>
                                                            setFailedProfileImage(profileImage)
                                                        }
                                                    />
                                                ) : (
                                                    <span className="avatar-fallback">
                                                        {initials}
                                                    </span>
                                                )}
                                            </span>
                                            <span className="header-action-label">
                                                Your account
                                            </span>
                                        </button>
                                    ) : (
                                        <Link
                                            href="/login"
                                            onClick={onNavigate}
                                            className="header-action button_2"
                                            aria-label="Sign in"
                                        >
                                            <BlocIcon name="user" size={22} />
                                            <span className="header-action-label">Sign in</span>
                                        </Link>
                                    )}
                                </li>
                            </ul>
                        )}
                    </div>
                </nav>
            </div>
        </header>
    );
}
