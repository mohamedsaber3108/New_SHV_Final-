import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Search, Hammer, Rocket } from "lucide-react";

const steps = [
  {
    icon: Search,
    title: "Identify",
    desc: "We map high-potential sectors and ecosystems globally, spotting opportunities before the market catches on.",
    color: "text-cyan",
    border: "border-t-cyan",
    glow: "group-hover:shadow-[0_0_24px_rgba(232,146,42,0.08)]",
  },
  {
    icon: Hammer,
    title: "Build & Invest",
    desc: "We co-create or invest with custom support packages — cloud credits, consulting, programs, and more.",
    color: "text-blue",
    border: "border-t-blue",
    glow: "group-hover:shadow-[0_0_24px_rgba(217,81,43,0.08)]",
  },
  {
    icon: Rocket,
    title: "Scale & Connect",
    desc: "We connect ventures to our partner ecosystems, opening doors to markets, capital, and networks worldwide.",
    color: "text-purple",
    border: "border-t-purple",
    glow: "group-hover:shadow-[0_0_24px_rgba(217,81,43,0.08)]",
  },
];

const AboutModel = () => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section className="relative z-10 py-24">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <motion.span className="font-mono text-xs tracking-[0.3em] uppercase text-cyan block mb-4"
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
            How We Work
          </motion.span>
          <motion.h2 className="font-display font-bold text-3xl md:text-5xl text-gradient"
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}>
            Our Model in Three Steps
          </motion.h2>
        </div>

        <div ref={ref} className="grid md:grid-cols-3 gap-6 relative">
          <div className="hidden md:block absolute top-1/2 left-[33%] w-[34%] -translate-y-1/2 z-0">
            <svg viewBox="0 0 300 20" className="w-full" fill="none">
              <motion.path
                d="M0 10 H140 M140 10 L130 5 M140 10 L130 15"
                stroke="hsl(27 87% 54%)" strokeWidth="1" opacity="0.3"
                initial={{ pathLength: 0 }} animate={inView ? { pathLength: 1 } : {}} transition={{ duration: 0.8, delay: 0.5 }}
              />
            </svg>
          </div>
          <div className="hidden md:block absolute top-1/2 left-[66%] w-[34%] -translate-y-1/2 z-0">
            <svg viewBox="0 0 300 20" className="w-full" fill="none">
              <motion.path
                d="M0 10 H140 M140 10 L130 5 M140 10 L130 15"
                stroke="hsl(12 72% 48%)" strokeWidth="1" opacity="0.3"
                initial={{ pathLength: 0 }} animate={inView ? { pathLength: 1 } : {}} transition={{ duration: 0.8, delay: 0.8 }}
              />
            </svg>
          </div>

          {steps.map((step, i) => (
            <motion.div
              key={i}
              className={`group relative z-10 glass rounded-xl ${step.border} border-t-2 p-8 transition-all duration-300 ${step.glow}`}
              initial={{ opacity: 0, y: 40 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.15 }}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className={`w-10 h-10 rounded-lg bg-surface-high flex items-center justify-center ${step.color}`}>
                  <step.icon size={20} />
                </div>
                <span className="font-mono text-xs text-text-secondary">Step {i + 1}</span>
              </div>
              <h3 className="font-display font-bold text-xl text-foreground mb-3">{step.title}</h3>
              <p className="font-body text-sm text-text-secondary leading-relaxed">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AboutModel;
