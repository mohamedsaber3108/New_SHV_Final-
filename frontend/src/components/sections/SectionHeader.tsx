import type { ReactNode } from "react";

interface SectionHeaderProps {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  /** Heading level. Pages own the single h1; sections use h2. */
  as?: "h1" | "h2" | "h3";
  className?: string;
}

const SectionHeader = ({ eyebrow, title, subtitle, as: Tag = "h2", className = "" }: SectionHeaderProps) => (
  <div className={`max-w-3xl ${className}`}>
    {eyebrow && (
      <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.3em] text-primary/80">{eyebrow}</p>
    )}
    <Tag className="font-display text-3xl font-bold leading-tight text-foreground md:text-4xl">{title}</Tag>
    {subtitle && <p className="mt-4 font-body text-base leading-relaxed text-text-secondary md:text-lg">{subtitle}</p>}
  </div>
);

export default SectionHeader;
