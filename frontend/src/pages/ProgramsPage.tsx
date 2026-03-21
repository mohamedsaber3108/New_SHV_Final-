import { useState, useEffect, useMemo } from "react";
import SEO from "@/components/SEO";
import { motion, AnimatePresence } from "framer-motion";
import {
  Cloud, Wrench, Package, GraduationCap, Handshake, DollarSign,
  Check, ChevronDown, Sparkles, ArrowRight,
} from "lucide-react";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from "@/components/ui/accordion";

/* ===== HERO ===== */
const Hero = () => (
  <section className="relative pt-16 pb-20 overflow-hidden">
    <div className="container mx-auto px-6 relative z-10">
      <motion.span
        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan/10 border border-cyan/20 font-mono text-xs text-cyan mb-8"
        animate={{ boxShadow: ["0 0 0px hsl(var(--cyan)/0)", "0 0 20px hsl(var(--cyan)/0.3)", "0 0 0px hsl(var(--cyan)/0)"] }}
        transition={{ duration: 2, repeat: Infinity }}
        initial={false}
      >
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan" />
        </span>
        Applications Open
      </motion.span>

      <motion.h1
        className="font-display font-extrabold text-4xl md:text-6xl lg:text-7xl text-gradient mb-6"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        Invest. Build. Launch.
      </motion.h1>
      <motion.p
        className="font-body text-lg md:text-xl text-text-secondary max-w-2xl"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        Seasonal cohort programs powered by a unique, non-dilutive investment model.
      </motion.p>
    </div>
  </section>
);

/* ===== PROCESS FLOW (6-step radial) ===== */
const processSteps = [
  { label: "Apply", icon: "📝" },
  { label: "Screening", icon: "🔍" },
  { label: "Selection", icon: "✅" },
  { label: "Package Design", icon: "📦" },
  { label: "Onboarding", icon: "🚀" },
  { label: "Growth", icon: "📈" },
];

const ProcessFlow = () => {
  const R = 150;
  const CX = 200;
  const CY = 200;
  const points = processSteps.map((_, i) => {
    const angle = (i / 6) * Math.PI * 2 - Math.PI / 2;
    return { x: CX + R * Math.cos(angle), y: CY + R * Math.sin(angle) };
  });

  return (
    <section className="py-24">
      <div className="container mx-auto px-6">
        <motion.h2
          className="font-display font-bold text-3xl md:text-4xl text-foreground text-center mb-4"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          How Our Program Works
        </motion.h2>
        <p className="font-body text-text-secondary text-center mb-16 max-w-xl mx-auto">
          Six stages from application to scale, designed for speed and founder alignment.
        </p>

        <div className="flex justify-center">
          <svg viewBox="0 0 400 400" className="w-full max-w-md">
            {/* Connecting lines */}
            {points.map((p, i) => {
              const next = points[(i + 1) % points.length];
              return (
                <motion.line
                  key={`line-${i}`}
                  x1={p.x} y1={p.y} x2={next.x} y2={next.y}
                  stroke="hsl(var(--cyan) / 0.2)"
                  strokeWidth="1"
                  initial={{ pathLength: 0, opacity: 0 }}
                  whileInView={{ pathLength: 1, opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.15 }}
                />
              );
            })}
            {/* Center ring */}
            <circle cx={CX} cy={CY} r={R} fill="none" stroke="hsl(var(--cyan) / 0.06)" strokeWidth="1" />
            {/* Step nodes */}
            {points.map((p, i) => (
              <motion.g
                key={i}
                initial={{ opacity: 0, scale: 0 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12 + 0.2 }}
              >
                <circle cx={p.x} cy={p.y} r="28" fill="hsl(var(--background))" stroke="hsl(var(--cyan) / 0.3)" strokeWidth="1" />
                <text x={p.x} y={p.y - 4} textAnchor="middle" fontSize="16">{processSteps[i].icon}</text>
                <text x={p.x} y={p.y + 12} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="8" fontFamily="DM Sans" fontWeight="500">
                  {processSteps[i].label}
                </text>
              </motion.g>
            ))}
            {/* Center text */}
            <text x={CX} y={CY - 6} textAnchor="middle" fill="hsl(var(--cyan))" fontSize="10" fontFamily="JetBrains Mono">
              6 Steps
            </text>
            <text x={CX} y={CY + 8} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="8" fontFamily="JetBrains Mono">
              ~12 weeks
            </text>
          </svg>
        </div>
      </div>
    </section>
  );
};

/* ===== PACKAGE BUILDER ===== */
const benefits = [
  { id: "cloud", icon: Cloud, label: "Cloud Credits", desc: "Up to $500K AWS/GCP/Azure", value: "$500K" },
  { id: "consulting", icon: Wrench, label: "Consulting Hours", desc: "Strategic + Technical", value: "120hrs" },
  { id: "saas", icon: Package, label: "SaaS Toolkit", desc: "Curated tools for your stack", value: "$50K" },
  { id: "program", icon: GraduationCap, label: "Program Access", desc: "Cohort events, workshops", value: "Full" },
  { id: "network", icon: Handshake, label: "Network Introductions", desc: "Investors, partners, clients", value: "50+" },
  { id: "cash", icon: DollarSign, label: "Cash Component", desc: "Optional equity-based", value: "$100K" },
];

const PackageBuilder = () => {
  const [selected, setSelected] = useState<Set<string>>(new Set(["cloud", "program"]));

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const selectedBenefits = benefits.filter((b) => selected.has(b.id));

  return (
    <section className="py-24">
      <div className="container mx-auto px-6">
        <motion.h2
          className="font-display font-bold text-3xl md:text-4xl text-foreground text-center mb-4"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          What You Could Receive
        </motion.h2>
        <p className="font-body text-text-secondary text-center mb-12 max-w-xl mx-auto">
          Click to build your hypothetical investment package.
        </p>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Benefit cards */}
          <div className="lg:col-span-2 grid sm:grid-cols-2 md:grid-cols-3 gap-4">
            {benefits.map((b) => {
              const active = selected.has(b.id);
              return (
                <motion.button
                  key={b.id}
                  onClick={() => toggle(b.id)}
                  className={`glass rounded-xl p-5 text-left transition-all duration-300 relative overflow-hidden ${
                    active ? "border-glow" : "hover:border-cyan/10"
                  }`}
                  whileTap={{ scale: 0.97 }}
                >
                  {active && (
                    <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-cyan flex items-center justify-center">
                      <Check size={12} className="text-cyan-foreground" />
                    </div>
                  )}
                  <b.icon size={24} className={`mb-3 ${active ? "text-cyan" : "text-text-secondary"}`} />
                  <h4 className="font-display font-semibold text-sm text-foreground mb-1">{b.label}</h4>
                  <p className="font-body text-xs text-text-secondary">{b.desc}</p>
                </motion.button>
              );
            })}
          </div>

          {/* Summary sidebar */}
          <div className="glass rounded-xl p-6 border-glow h-fit lg:sticky lg:top-24">
            <h3 className="font-mono text-xs tracking-[0.2em] uppercase text-cyan mb-5">Your Estimated Package</h3>
            <AnimatePresence mode="popLayout">
              {selectedBenefits.length === 0 && (
                <motion.p
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="font-body text-sm text-text-secondary"
                >
                  Select benefits to build your package.
                </motion.p>
              )}
              {selectedBenefits.map((b) => (
                <motion.div
                  key={b.id}
                  layout
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className="flex items-center justify-between py-2 border-b border-cyan/10 last:border-0"
                >
                  <span className="font-body text-sm text-foreground">{b.label}</span>
                  <span className="font-mono text-sm text-cyan">{b.value}</span>
                </motion.div>
              ))}
            </AnimatePresence>

            {selectedBenefits.length > 0 && (
              <motion.button
                className="mt-6 w-full px-6 py-3 rounded-lg bg-cyan text-cyan-foreground font-body font-medium text-sm inline-flex items-center justify-center gap-2"
                whileHover={{ boxShadow: "0 0 30px hsl(var(--cyan) / 0.4)" }}
                whileTap={{ scale: 0.97 }}
              >
                Apply Now <ArrowRight size={14} />
              </motion.button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

/* ===== COHORT SCHEDULE ===== */
const cohorts = [
  { q: "Q1 2025", label: "Cohort 1", status: "closed" as const },
  { q: "Q2 2025", label: "Cohort 2", status: "open" as const },
  { q: "Q3 2025", label: "Cohort 3", status: "soon" as const },
  { q: "Q4 2025", label: "Cohort 4", status: "soon" as const },
];

const statusStyles = {
  closed: { bg: "bg-surface-high", text: "text-text-secondary", label: "Closed" },
  open: { bg: "bg-cyan/10", text: "text-cyan", label: "Applications Open" },
  soon: { bg: "bg-surface-high", text: "text-text-secondary", label: "Coming Soon" },
};

const CohortSchedule = () => (
  <section className="py-24">
    <div className="container mx-auto px-6">
      <motion.h2
        className="font-display font-bold text-3xl md:text-4xl text-foreground text-center mb-12"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        Cohort Schedule
      </motion.h2>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 max-w-4xl mx-auto">
        {cohorts.map((c, i) => {
          const s = statusStyles[c.status];
          return (
            <motion.div
              key={c.q}
              className={`glass rounded-xl p-6 text-center relative overflow-hidden ${c.status === "open" ? "border-glow" : ""}`}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              {c.status === "open" && (
                <div className="absolute inset-0 bg-gradient-to-b from-cyan/5 to-transparent pointer-events-none" />
              )}
              <span className="font-mono text-xs tracking-widest uppercase text-text-secondary block mb-2 relative z-10">{c.q}</span>
              <h3 className="font-display font-bold text-lg text-foreground mb-3 relative z-10">{c.label}</h3>
              <span className={`inline-flex px-3 py-1 rounded-full text-[11px] font-mono ${s.bg} ${s.text} relative z-10`}>
                {c.status === "open" && (
                  <span className="relative flex h-2 w-2 mr-2 self-center">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan" />
                  </span>
                )}
                {s.label}
              </span>
            </motion.div>
          );
        })}
      </div>
    </div>
  </section>
);

/* ===== CRITERIA ===== */
const criteria = [
  { label: "Stage", value: "Pre-Seed to Series A" },
  { label: "Sector", value: "Any (sector agnostic)" },
  { label: "Team", value: "Strong founding team" },
  { label: "Market", value: "Clear TAM + opportunity" },
  { label: "Traction", value: "Some signal (revenue, users, LOIs)" },
  { label: "Ecosystem Fit", value: "Potential for ecosystem leverage" },
];

const CriteriaSection = () => (
  <section className="py-24">
    <div className="container mx-auto px-6 max-w-3xl">
      <motion.h2
        className="font-display font-bold text-3xl md:text-4xl text-foreground text-center mb-4"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        What We Look For
      </motion.h2>
      <p className="font-body text-text-secondary text-center mb-12">
        We're stage and sector agnostic — what matters is the team, the market, and the fit.
      </p>

      <div className="grid sm:grid-cols-2 gap-4">
        {criteria.map((c, i) => (
          <motion.div
            key={c.label}
            className="glass rounded-xl p-5 flex gap-4 items-start"
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08 }}
          >
            <div className="w-8 h-8 rounded-lg bg-cyan/10 flex items-center justify-center shrink-0 mt-0.5">
              <Check size={14} className="text-cyan" />
            </div>
            <div>
              <h4 className="font-display font-semibold text-sm text-foreground mb-1">{c.label}</h4>
              <p className="font-body text-xs text-text-secondary">{c.value}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

/* ===== FAQ ===== */
const faqs = [
  { q: "What's the difference between your program and a traditional accelerator?", a: "Unlike traditional accelerators, we don't take a fixed equity stake upfront. Our model is non-dilutive by default — we invest through credits, tools, and consulting. Equity is only involved in the optional cash component, and even then it's negotiated on founder-friendly terms." },
  { q: "Do you take equity?", a: "Not by default. Our core package is entirely non-dilutive (cloud credits, SaaS tools, consulting, network). The optional cash component may involve equity, but it's always negotiated transparently and on terms that prioritize founder ownership." },
  { q: "How is the investment package determined?", a: "Each package is custom-built during the 'Package Design' phase. We assess your startup's needs, stage, and goals to assemble the right mix of credits, tools, consulting hours, and introductions." },
  { q: "How long is the program?", a: "Each cohort runs for approximately 12 weeks, with ongoing alumni support and ecosystem access after graduation." },
  { q: "Can international startups apply?", a: "Absolutely. We operate across 12+ countries and actively seek founders from MENA, Africa, Asia, the Americas, and Europe. Our ecosystem is designed for cross-border collaboration." },
  { q: "Who are the mentors and partners?", a: "Our mentors include seasoned founders, VCs, and domain experts from our partner ecosystems. Partners range from cloud providers (AWS, GCP, Azure) to enterprise SaaS companies and regional innovation hubs." },
  { q: "What happens after the program?", a: "Graduates join our alumni network with continued access to deal flow, co-investment opportunities, ecosystem introductions, and follow-on support from our studio team." },
  { q: "How do you pick cohort members?", a: "We evaluate team strength, market clarity, traction signals, and ecosystem fit. We aim for a diverse cohort across sectors and geographies to maximize cross-pollination." },
];

const FaqSection = () => (
  <section className="py-24">
    <div className="container mx-auto px-6 max-w-3xl">
      <motion.h2
        className="font-display font-bold text-3xl md:text-4xl text-foreground text-center mb-12"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        Frequently Asked Questions
      </motion.h2>

      <Accordion type="single" collapsible className="space-y-3">
        {faqs.map((f, i) => (
          <AccordionItem
            key={i}
            value={`faq-${i}`}
            className="glass rounded-xl px-6 border-0 data-[state=open]:border-glow transition-all duration-300"
          >
            <AccordionTrigger className="font-body text-sm text-foreground hover:no-underline py-5">
              {f.q}
            </AccordionTrigger>
            <AccordionContent className="font-body text-sm text-text-secondary leading-relaxed pb-5">
              {f.a}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  </section>
);

/* ===== CTA BANNER with countdown ===== */
const TARGET = new Date("2025-06-01T00:00:00Z").getTime();

const useCountdown = () => {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const diff = Math.max(0, TARGET - now);
  return {
    d: Math.floor(diff / 86400000),
    h: Math.floor((diff % 86400000) / 3600000),
    m: Math.floor((diff % 3600000) / 60000),
    s: Math.floor((diff % 60000) / 1000),
  };
};

const CtaBanner = () => {
  const { d, h, m, s } = useCountdown();
  const dots = useMemo(() => {
    const arr: { x: number; y: number; delay: number }[] = [];
    for (let i = 0; i < 30; i++) arr.push({ x: Math.random() * 100, y: Math.random() * 100, delay: Math.random() * 3 });
    return arr;
  }, []);

  return (
    <section className="py-24">
      <div className="container mx-auto px-6">
        <motion.div
          className="relative glass rounded-2xl p-10 md:p-16 overflow-hidden border-glow text-center"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          {/* Particles */}
          {dots.map((d, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 rounded-full bg-cyan"
              style={{ left: `${d.x}%`, top: `${d.y}%` }}
              animate={{ opacity: [0.05, 0.3, 0.05] }}
              transition={{ duration: 2 + d.delay, repeat: Infinity, delay: d.delay }}
            />
          ))}

          <div className="relative z-10">
            <h2 className="font-display font-extrabold text-3xl md:text-5xl text-foreground mb-6">
              Ready to Join the Next Cohort?
            </h2>

            {/* Countdown */}
            <div className="flex justify-center gap-6 md:gap-8 mb-8">
              {[
                { v: d, l: "Days" },
                { v: h, l: "Hours" },
                { v: m, l: "Min" },
                { v: s, l: "Sec" },
              ].map((item, i) => (
                <div key={item.l} className="flex flex-col items-center">
                  <span className="font-display font-bold text-3xl md:text-4xl text-gradient tabular-nums">
                    {String(item.v).padStart(2, "0")}
                  </span>
                  <span className="font-mono text-[10px] tracking-widest uppercase text-text-secondary mt-1">{item.l}</span>
                </div>
              ))}
            </div>

            <motion.button
              className="px-10 py-4 rounded-lg bg-cyan text-cyan-foreground font-body font-medium text-sm tracking-wide inline-flex items-center gap-2"
              whileHover={{ boxShadow: "0 0 40px hsl(var(--cyan) / 0.4)" }}
              whileTap={{ scale: 0.97 }}
            >
              Apply Now <ArrowRight size={16} />
            </motion.button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

/* ===== PAGE ===== */
const ProgramsPage = () => (
  <div>
    <SEO title="Programs" description="Seasonal cohort programs powered by non-dilutive investment. Cloud credits, consulting, SaaS tools, and more." path="/programs" />
    <Hero />
    <ProcessFlow />
    <PackageBuilder />
    <CohortSchedule />
    <CriteriaSection />
    <FaqSection />
    <CtaBanner />
  </div>
);

export default ProgramsPage;
