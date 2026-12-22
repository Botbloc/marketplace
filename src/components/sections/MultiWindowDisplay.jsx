import React from "react";
import Link from "next/link";
import BlocIcon from "../elements/BlocIcon";
import SectionHeading from "../elements/SectionHeading";

const cards = [
    {
        className: "bloc-feature-main",
        eyebrow: "For businesses",
        title: "Your next step in automation.",
        description:
            "Explore how robotics can fit into your workflow, from a single task to a bigger ambition.",
        href: "/uses_cases",
        link: "Explore use cases",
        icon: "grid",
    },
    {
        className: "bloc-feature-about",
        eyebrow: "Meet BotBloc",
        title: "Built around possibility.",
        description: "Get to know the idea behind our modular robotics ecosystem.",
        href: "/about",
        link: "Our story",
        icon: "cube",
    },
    {
        className: "bloc-feature-invest",
        eyebrow: "For investors",
        title: "Help shape what’s next.",
        description: "Discover our vision for a more accessible robotics future.",
        href: "/investors",
        link: "Explore the opportunity",
        icon: "motion",
    },
    {
        className: "bloc-feature-sell",
        eyebrow: "For creators",
        title: "You build it. Let’s bring it further.",
        description: "Find a home for your components in the BotBloc marketplace.",
        href: "/selling-with-us",
        link: "Build and sell with us",
        icon: "tools",
    },
];

const MultiWindowDisplay = () => (
    <section className="bloc-ecosystem bloc-container" aria-labelledby="ecosystem-heading">
        <SectionHeading
            eyebrow="More than a marketplace"
            title={<span id="ecosystem-heading">A place for your next move.</span>}
            description="Find the parts, the possibilities, and your place in robotics."
        />
        <div className="bloc-feature-grid">
            {cards.map((card) => (
                <Link
                    key={card.href}
                    href={card.href}
                    className={`bloc-feature-card ${card.className}`}
                >
                    <span className="bloc-feature-icon">
                        <BlocIcon name={card.icon} size={25} />
                    </span>
                    <div>
                        <p className="bloc-eyebrow">{card.eyebrow}</p>
                        <h3>{card.title}</h3>
                        <p>{card.description}</p>
                    </div>
                    <span className="bloc-feature-link">
                        {card.link}
                        <BlocIcon name="diagonal" size={18} />
                    </span>
                    {card.className === "bloc-feature-main" && (
                        <div className="bloc-feature-blocks" aria-hidden="true">
                            <span />
                            <span />
                            <span />
                            <span />
                        </div>
                    )}
                </Link>
            ))}
        </div>
    </section>
);

export default MultiWindowDisplay;
