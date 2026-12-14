import type { LucideIcon } from "lucide-react";
import { ClipboardCheck, Rocket, Wrench } from "lucide-react";
import SectionHeader from "@/components/sections/SectionHeader";
import Reveal from "@/components/motion/Reveal";

export interface Step {
  title: string;
  body: string;
}

interface HowItWorksProps {
  title: string;
  steps: Step[];
  eyebrow?: string;
  icons?: LucideIcon[];
}

const DEFAULT_ICONS: LucideIcon[] = [ClipboardCheck, Wrench, Rocket];

/** Numbered steps. Three columns joined by a line on desktop, stacked on mobile. */
const HowItWorks = ({ title, steps, eyebrow, icons = DEFAULT_ICONS }: HowItWorksProps) => (
  <section className="relative z-10 py-16 md:py-24" aria-labelledby="how-it-works-title">
    <div className="container mx-auto px-6">
      <SectionHeader eyebrow={eyebrow} title={<span id="how-it-works-title">{title}</span>} />
      <ol className="relative mt-12 grid gap-6 md:grid-cols-3">
        {/* The line that joins the step numbers on desktop. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[16%] top-[2.65rem] hidden h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent md:block"
        />
        {steps.map((step, i) => {
          const Icon = icons[i % icons.length];
          return (
            <Reveal as="li" key={step.title} delay={i * 0.1} className="card-lift group relative rounded-2xl border border-border bg-card p-6">
              <div className="mb-5 flex items-center gap-3">
                <span
                  className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground"
                  aria-hidden="true"
                >
                  <Icon size={20} />
                </span>
                <span className="font-mono text-xs tracking-widest text-primary/70" aria-hidden="true">
                  0{i + 1}
                </span>
              </div>
              <h3 className="font-display text-xl font-semibold text-foreground">{step.title}</h3>
              <p className="mt-2 font-body text-sm leading-relaxed text-text-secondary">{step.body}</p>
            </Reveal>
          );
        })}
      </ol>
    </div>
  </section>
);

export default HowItWorks;
