import { Fragment } from "react";
import type { Step } from "@/components/gateway/HowItWorks";

/**
 * Three-step TSD flow. An arrow sits between steps and flips with the page direction
 * (right-pointing in LTR, left-pointing in RTL; down-pointing when the steps stack).
 */
const Arrow = () => (
  <svg
    width="40"
    height="16"
    viewBox="0 0 40 16"
    fill="none"
    aria-hidden="true"
    className="mx-auto hidden shrink-0 text-primary/60 md:block rtl:-scale-x-100"
  >
    <path d="M0 8h36M30 2l7 6-7 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const TSDFlow = ({ steps }: { steps: Step[] }) => (
  <ol className="grid items-stretch gap-4 md:grid-cols-[1fr_auto_1fr_auto_1fr]">
    {steps.map((step, i) => (
      <Fragment key={step.title}>
        <li className="card-lift scroll-rise rounded-2xl border border-border bg-card p-6">
          <span className="font-mono text-xs text-primary">0{i + 1}</span>
          <h3 className="mt-2 font-display text-lg font-semibold text-foreground">{step.title}</h3>
          <p className="mt-2 font-body text-sm leading-relaxed text-text-secondary">{step.body}</p>
        </li>
        {i < steps.length - 1 && (
          <li aria-hidden="true" className="flex items-center justify-center">
            <Arrow />
            <span className="block h-4 w-px bg-primary/40 md:hidden" />
          </li>
        )}
      </Fragment>
    ))}
  </ol>
);

export default TSDFlow;
