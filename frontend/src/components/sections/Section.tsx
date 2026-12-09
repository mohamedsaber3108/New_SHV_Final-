import type { ReactNode } from "react";

/** Standard page section: vertical rhythm and the page container. */
const Section = ({ children, id, tone = "base", labelledBy }: { children: ReactNode; id?: string; tone?: "base" | "surface"; labelledBy?: string }) => (
  <section
    id={id}
    aria-labelledby={labelledBy}
    className={`relative z-10 py-16 md:py-24 ${tone === "surface" ? "bg-surface" : ""}`}
  >
    <div className="container mx-auto px-6">{children}</div>
  </section>
);

export default Section;
