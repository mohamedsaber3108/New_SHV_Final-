import { motion, useReducedMotion } from "framer-motion";
import SectionHeader from "@/components/sections/SectionHeader";

export interface Step {
  title: string;
  body: string;
}

interface HowItWorksProps {
  title: string;
  steps: Step[];
  eyebrow?: string;
}

/** Numbered steps. Three columns on desktop, stacked on mobile. */
const HowItWorks = ({ title, steps, eyebrow }: HowItWorksProps) => {
  const reduce = useReducedMotion();
  return (
    <section className="relative z-10 py-16 md:py-24" aria-labelledby="how-it-works-title">
      <div className="container mx-auto px-6">
        <SectionHeader eyebrow={eyebrow} title={<span id="how-it-works-title">{title}</span>} />
        <ol className="mt-10 grid gap-6 md:grid-cols-3">
          {steps.map((step, i) => (
            <motion.li
              key={step.title}
              className="rounded-xl border border-border bg-card p-6"
              initial={reduce ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
            >
              <span
                className="mb-4 flex h-9 w-9 items-center justify-center rounded-full border border-primary/40 font-mono text-sm text-primary"
                aria-hidden="true"
              >
                {i + 1}
              </span>
              <h3 className="font-display text-xl font-semibold text-foreground">{step.title}</h3>
              <p className="mt-2 font-body text-sm leading-relaxed text-text-secondary">{step.body}</p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default HowItWorks;
