"use client";
import React, { useEffect, useId, useRef } from "react";
import { useSidebar } from "../../global_quantity/SidebarContext";
import BlocIcon from "../elements/BlocIcon";
import type { SidebarLayerProps } from "../../types/Components";

const SidebarLayer = ({ children, header }: SidebarLayerProps) => {
    const { isOpen, closeSidebar } = useSidebar();
    const panelRef = useRef<HTMLDivElement>(null);
    const titleId = useId();

    useEffect(() => {
        if (!isOpen) return;
        const previousFocus = document.activeElement as HTMLElement | null;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        panelRef.current?.focus({ preventScroll: true });

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                event.preventDefault();
                event.stopPropagation();
                closeSidebar();
            }
            if (event.key !== "Tab") return;
            const items = Array.from(
                panelRef.current?.querySelectorAll<HTMLElement>(
                    'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), [tabindex="0"]'
                ) || []
            ).filter(
                (item) =>
                    item.getClientRects().length > 0 && !item.closest(".accordion-body:not(.open)")
            );
            const first = items[0];
            const last = items[items.length - 1];
            if (!first) {
                event.preventDefault();
                return;
            }
            if (
                event.shiftKey &&
                (document.activeElement === first || document.activeElement === panelRef.current)
            ) {
                event.preventDefault();
                last.focus();
            } else if (
                !event.shiftKey &&
                (document.activeElement === last || document.activeElement === panelRef.current)
            ) {
                event.preventDefault();
                first.focus();
            }
        };
        document.addEventListener("keydown", onKeyDown, true);
        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener("keydown", onKeyDown, true);
            if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
        };
    }, [isOpen, closeSidebar]);

    return (
        <>
            <div
                className={`sidebar-overlay ${isOpen ? "open" : ""}`}
                onClick={closeSidebar}
                aria-hidden="true"
            />
            <div
                ref={panelRef}
                className={`sidebar-panel ${isOpen ? "open" : ""}`}
                role="dialog"
                aria-modal={isOpen ? true : undefined}
                aria-labelledby={titleId}
                aria-hidden={!isOpen}
                inert={!isOpen}
                tabIndex={-1}
            >
                <div className="sidebar_header">
                    <h2 id={titleId}>{header}</h2>
                    <button type="button" onClick={closeSidebar} aria-label="Close filters">
                        <BlocIcon name="close" size={20} />
                    </button>
                </div>
                <div className="sidebar-content">{children}</div>
            </div>
        </>
    );
};

export default SidebarLayer;
