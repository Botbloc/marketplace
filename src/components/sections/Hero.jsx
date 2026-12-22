"use client";
import React, { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import robot from "../../assets/images/test_image.png";
import BlocIcon from "../elements/BlocIcon";

const Hero = () => {
    const heroRef = useRef(null);

    useEffect(() => {
        const hero = heroRef.current;
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
        let frame = null;

        // Keep the original slower background and shrinking foreground as separate layers.
        const updateLayers = () => {
            frame = null;
            const rect = hero.getBoundingClientRect();
            const distance = Math.min(Math.max(-rect.top, 0), rect.height);
            const progress = distance / (rect.height || 1);
            hero.style.setProperty(
                "--hero-parallax",
                reducedMotion.matches ? "0px" : `${distance * 0.7}px`
            );
            hero.style.setProperty("--hero-shrink", reducedMotion.matches ? "0" : String(progress));
        };

        const scheduleUpdate = () => {
            if (frame === null) frame = window.requestAnimationFrame(updateLayers);
        };

        updateLayers();
        window.addEventListener("scroll", scheduleUpdate, { passive: true });
        window.addEventListener("resize", scheduleUpdate);
        reducedMotion.addEventListener("change", scheduleUpdate);

        return () => {
            if (frame !== null) window.cancelAnimationFrame(frame);
            window.removeEventListener("scroll", scheduleUpdate);
            window.removeEventListener("resize", scheduleUpdate);
            reducedMotion.removeEventListener("change", scheduleUpdate);
        };
    }, []);

    return (
        <section ref={heroRef} className="bloc-hero-shell" aria-labelledby="home-heading">
            <div className="bloc-hero-background">
                <Image
                    src={robot}
                    alt="Digital illustration of a modular robotic arm"
                    fill
                    sizes="100vw"
                    priority
                />
            </div>
            <div className="bloc-hero bloc-container">
                <div className="bloc-hero-copy">
                    <p className="bloc-eyebrow">
                        <span className="bloc-status-dot" /> The building blocks of robotics
                    </p>
                    <h1 id="home-heading">
                        Big ideas.
                        <br />
                        Built <span>bloc by bloc.</span>
                    </h1>
                    <p className="bloc-hero-description">
                        Discover modular robotics components. Build the solution your business
                        needs. Bring your next idea to life.
                    </p>
                    <div className="bloc-actions">
                        <Link href="/productlist" className="bloc-button bloc-button-accent">
                            Explore the marketplace
                            <BlocIcon name="arrow" size={19} />
                        </Link>
                        <Link href="/uses_cases" className="bloc-text-link">
                            See what’s possible
                            <BlocIcon name="diagonal" size={17} />
                        </Link>
                    </div>
                    <div className="bloc-hero-note">
                        <span className="bloc-note-mark">
                            <BlocIcon name="cube" size={20} />
                        </span>
                        <span>
                            For the makers, the builders,
                            <br />
                            <strong>and the businesses moving forward.</strong>
                        </span>
                    </div>
                </div>
            </div>
            <div className="bloc-visual-label">
                <BlocIcon name="cube" size={20} />
                <span>
                    One ecosystem.
                    <br />
                    <strong>Your next solution.</strong>
                </span>
            </div>
            <div className="bloc-hero-footer bloc-container">
                <span>From components to creation.</span>
                <a href="#building-blocks" className="bloc-hero-scroll">
                    Explore the building blocks
                    <BlocIcon name="arrow" size={18} />
                </a>
            </div>
        </section>
    );
};

export default Hero;
