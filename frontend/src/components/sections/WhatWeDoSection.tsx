import { useRef } from "react";
import { motion, useInView } from "framer-motion";

const StudioIcon = () => (
  <svg width="40" height="40" viewBox="0 0 40 40" fill="none" className="text-cyan group-hover:animate-pulse">
    <rect x="8" y="20" width="8" height="14" rx="1" stroke="currentColor" strokeWidth="1.5" opacity="0.6" />
    <rect x="16" y="14" width="8" height="20" rx="1" stroke="currentColor" strokeWidth="1.5" opacity="0.8" />
    <rect x="24" y="8" width="8" height="26" rx="1" stroke="currentColor" strokeWidth="1.5" />
    <path d="M12 6L20 2L28 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
    <circle cx="20" cy="24" r="2" fill="currentColor" opacity="0.4" />
  </svg>
);

const LabIcon = () => (
  <svg width="40" height="40" viewBox="0 0 40 40" fill="none" className="text-purple">
    <path d="M16 6V16L8 32H32L24 16V6" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <line x1="14" y1="6" x2="26" y2="6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <circle cx="18" cy="26" r="2" fill="currentColor" opacity="0.5" />
    <circle cx="24" cy="24" r="1.5" fill="currentColor" opacity="0.3" />
    <circle cx="21" cy="29" r="1" fill="currentColor" opacity="0.4" />
    <path d="M12 22H28" stroke="currentColor" strokeWidth="1" opacity="0.3" strokeDasharray="2 2" />
  </svg>
);

const InvestIcon = () => (
  <svg width="40" height="40" viewBox="0 0 40 40" fill="none" className="text-cyan">
    <path d="M6 34L14 22L20 26L28 12L34 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M28 6H34V12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="14" cy="22" r="2" fill="currentColor" opacity="0.4" />
    <circle cx="20" cy="26" r="2" fill="currentColor" opacity="0.4" />
    <circle cx="28" cy="12" r="2" fill="currentColor" opacity="0.4" />
  </svg>
);

const pillars = [
  {
    icon: <StudioIcon />,
    title: "Venture Studio",
    description:
      "We incubate and co-build startups from the ground up. From idea validation to MVP to market — we're in the trenches with you.",
    tags: ["Ideation", "Co-Building", "MVP", "Go-to-Market"],
    borderColor: "border-t-cyan",
    tagDot: "bg-cyan",
  },
  {
    icon: <LabIcon />,
    title: "Venture Lab",
    description:
      "A research and experimentation environment where new models are tested. We partner with ecosystems globally to explore, validate, and launch new ventures.",
    tags: ["Research", "Validation", "Ecosystem Access", "Global"],
    borderColor: "border-t-purple",
    tagDot: "bg-purple",
  },
  {
    icon: <InvestIcon />,
    title: "Smart Investment",
    description:
      "We invest differently. Our capital comes as: cloud credits, consulting, programs, SaaS tools, and cash — fully customized per startup.",
    tags: ["Credits", "Cloud", "Consulting", "Programs"],
    borderColor: "border-t-cyan",
    tagDot: "bg-cyan",
  },
];

const investBadges = [
  { label: "Sector Agnostic", color: "bg-cyan" },
  { label: "Global", color: "bg-purple" },
  { label: "Customized", color: "bg-cyan" },
];

const WhatWeDoSection = () => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section className="relative z-10 py-24 md:py-32">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16 max-w-2xl mx-auto">
          <motion.span
            className="font-mono text-xs tracking-[0.3em] uppercase text-cyan block mb-4"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            Our Model
          </motion.span>
          <motion.h2
            className="font-display font-bold text-3xl md:text-5xl text-gradient mb-5"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            Three Ways We Create Value
          </motion.h2>
          <motion.p
            className="font-body text-lg text-text-secondary"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            We don&apos;t just invest — we build, partner, and grow alongside
            every venture we touch.
          </motion.p>
        </div>

        <div ref={ref} className="grid md:grid-cols-3 gap-6 mb-12">
          {pillars.map((pillar, i) => (
            <motion.div
              key={i}
              className={`group glass rounded-xl border-t-2 ${pillar.borderColor} p-8 flex flex-col`}
              initial={{ opacity: 0, y: 50 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{
                duration: 0.5,
                delay: i * 0.15,
                ease: [0.25, 0.46, 0.45, 0.94],
              }}
            >
              <div className="mb-5">{pillar.icon}</div>
              <h3 className="font-display font-bold text-xl text-foreground mb-3">
                {pillar.title}
              </h3>
              <p className="font-body text-sm text-text-secondary leading-relaxed mb-6 flex-1">
                {pillar.description}
              </p>
              <div className="flex flex-wrap gap-2">
                {pillar.tags.map((tag) => (
                  <span
                    key={tag}
                    className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono tracking-wide text-text-secondary border border-cyan/10 bg-surface"
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${pillar.tagDot} opacity-60`} />
                    {tag}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          className="relative glass rounded-xl p-8 md:p-10 overflow-hidden border-glow"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <div
            className="absolute inset-0 pointer-events-none overflow-hidden"
            aria-hidden
          >
            <div
              className="absolute top-0 left-0 w-1/3 h-full animate-scan-line"
              style={{
                background:
                  "linear-gradient(90deg, transparent, rgba(232,146,42,0.02), transparent)",
              }}
            />
          </div>

          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center gap-6">
            <p className="font-body text-base text-text-secondary leading-relaxed flex-1">
              <span className="mr-2">🔁</span>
              Our investment model is unique. Every startup in our portfolio
              receives a custom-designed support package — not one size fits all.
            </p>
            <div className="flex flex-wrap gap-3 shrink-0">
              {investBadges.map((badge) => (
                <span
                  key={badge.label}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg glass font-mono text-xs tracking-wide text-foreground"
                >
                  <span className={`w-2 h-2 rounded-full ${badge.color}`} />
                  {badge.label}
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default WhatWeDoSection;
