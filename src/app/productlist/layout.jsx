// app/layout.tsx
import { Suspense } from "react";
export const metadata = {
    title: "Shop robotics components | BotBloc",
    description:
        "Discover modular robotics components, compare specifications, and find the right building blocks for your next project.",
};

export default function layout({ children }) {
    return <Suspense fallback={null}>{children}</Suspense>;
}
