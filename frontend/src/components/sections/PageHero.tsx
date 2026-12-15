import type { ReactNode } from "react";
import { Link } from "react-router-dom";

export interface Cta {
  label: string;
  to: string;
  variant?: "primary" | "outline";
}

const ctaClass = {
  primary:
    "rounded-lg bg-primary px-6 py-3 font-body text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90",
  outline:
    "rounded-lg border border-primary/40 px-6 py-3 font-body text-sm font-medium text-primary transition-colors hover:bg-primary/10",
};

const focus =
  " btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export const CtaLink = ({ cta }: { cta: Cta }) => (
  <Link to={cta.to} className={ctaClass[cta.variant ?? "primary"] + focus}>
    {cta.label}
  </Link>
);

interface PageHeroProps {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  ctas?: Cta[];
}

/** The single h1 of a content page. No animation, no gradient text: it must read fast. */
const PageHero = ({ eyebrow, title, subtitle, ctas = [] }: PageHeroProps) => (
  <section className="relative z-10 overflow-hidden pb-12 pt-16 md:pb-16 md:pt-24">
    {/* Decoration only: a slow warm glow and the SHV diamond outline. The text itself does not move. */}
    <div aria-hidden="true" className="hero-aurora pointer-events-none absolute -inset-[20%] opacity-70" />
    <svg aria-hidden="true" viewBox="0 0 64 64" className="pointer-events-none absolute -end-24 top-1/2 hidden h-[28rem] w-[28rem] -translate-y-1/2 opacity-[0.07] lg:block">
      <path d="M32 3 L61 32 L32 61 L3 32 Z" fill="none" stroke="hsl(var(--primary))" strokeWidth="0.6" />
      <path d="M32 17 L47 32 L32 47 L17 32 Z" fill="none" stroke="hsl(var(--primary))" strokeWidth="0.6" />
    </svg>
    <div className="container relative mx-auto px-6">
      {eyebrow && <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.3em] text-primary/80">{eyebrow}</p>}
      <h1 className="max-w-4xl font-display text-4xl font-bold leading-[1.1] tracking-tight text-foreground md:text-6xl">
        {title}
      </h1>
      {subtitle && <p className="mt-6 max-w-2xl font-body text-lg leading-relaxed text-text-secondary">{subtitle}</p>}
      {ctas.length > 0 && (
        <div className="mt-8 flex flex-wrap gap-4">
          {ctas.map((c) => (
            <CtaLink key={c.to + c.label} cta={c} />
          ))}
        </div>
      )}
    </div>
  </section>
);

export default PageHero;
