import React from "react";
import Hero from "../components/sections/Hero";
import MultiWindowDisplay from "../components/sections/MultiWindowDisplay";
import Product_display from "../components/sections/Product_display";
import CategoryLinks from "../components/sections/CategoryLinks";
import Link from "next/link";
import BlocIcon from "../components/elements/BlocIcon";
export default function Home() {
    return (
        <div className="bloc-page bloc-home">
            <Hero />
            <div id="building-blocks" className="bloc-home-content">
                <CategoryLinks />
                <Product_display theme="Trending" />
                <MultiWindowDisplay />
                <section className="bloc-home-cta bloc-container">
                    <div>
                        <p className="bloc-eyebrow">Let’s build something</p>
                        <h2>Your idea. The next bloc.</h2>
                        <p>Find your starting point in the marketplace.</p>
                    </div>
                    <Link href="/productlist" className="bloc-button bloc-button-primary">
                        Find your components
                        <BlocIcon name="arrow" size={19} />
                    </Link>
                </section>
            </div>
        </div>
    );
}
