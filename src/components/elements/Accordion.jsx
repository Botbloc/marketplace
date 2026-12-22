// Accordion.jsx
"use client";
import React, { useState,useRef, useEffect, useId } from "react";
import useContainerWidth from "../hooks/useContainerWidth";

export default function Accordion({ 
  title, 
  mobileOnly = false, // if true: only collapsible on mobile
  defaultOpen = false,
  breakpoint = 350,
  children, 
  
  
}) {
  const [open, setOpen] = useState(defaultOpen);
  const contentId = useId();
  const [isNarrow, setIsNarrow] = useState(false);  
  const { ref, width } = useContainerWidth();

  useEffect (()=> {
    if (width < breakpoint){
      setIsNarrow(true);
    }
    else{
      setIsNarrow(false);
    }
  },[width, breakpoint]);

  const handleToggle = () => {
    // If it's mobile-only, desktop clicks will be disabled via CSS,
    // but no harm keeping logic simple here.
    setOpen((prev) => !prev);
  };

   const sectionClass = [
    "accordion-section",
    mobileOnly ? "accordion--mobile-only" : "",
    isNarrow ? "is-narrow" : "is-wide"
  ]
    .filter(Boolean)
    .join(" ");

   return (
    <div 
      ref={ref}
      className={sectionClass} 
    >
      <button
        type="button"
        className={`accordion-header ${open ? "open" : ""}`}
        onClick={handleToggle}
        aria-expanded={mobileOnly ? undefined : open}
        aria-controls={contentId}
      >
        <span>{title}</span>
        <span className="chevron" aria-hidden="true">
          ▾
        </span>
      </button>

      <div id={contentId} className={`accordion-body ${open ? "open" : ""}`} inert={!mobileOnly && !open}>{children}</div>
    </div>
  );
}
