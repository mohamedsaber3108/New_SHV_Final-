import { useRef } from "react";
import { motion, useInView } from "framer-motion";

const partners = [
  {
    label: "INVESTMENT ARM",
    title: "USAM",
    description:
      "Start Hub Ventures serves as the lead investment arm for USAM, driving investments across all USAM products and portfolio — leading rounds and unlocking ecosystem value.",
    role: "Lead Investment Arm + Round Leader",
    color: "cyan",
    borderClass: "border-t-cyan",
    glowClass: "group-hover:shadow-[0_0_24px_rgba(232,146,42,0.08)]",
    dotColor: "bg-cyan",
  },
  {
    label: "INVESTMENT PARTNER",
    title: "RAISE Summit",
    description:
      "As the official Investment Partner of RAISE Summit, we bridge event-driven deal flow with our portfolio and ecosystem, connecting founders with capital at scale.",
    role: "Official Investment Partner",
    color: "purple",
    borderClass: "border-t-purple",
    glowClass: "group-hover:shadow-[0_0_24px_rgba(217,81,43,0.08)]",
    dotColor: "bg-purple",
  },
  {
    label: "INVESTMENT ARM",
    title: "Flowly AI",
    description:
      "We are the investment arm for Flowly AI Holding Company — leading rounds for all Flowly products, providing cloud credits, and accelerating their AI-first ventures.",
    role: "Lead Rounds + Credits Provider",
    color: "cyan",
    borderClass: "border-t-cyan",
    glowClass: "group-hover:shadow-[0_0_24px_rgba(217,81,43,0.08)]",
    dotColor: "bg-purple",
  },
];

const ConnectionDiagram = () => (
  <div className="relative w-full max-w-md mx-auto h-48 my-8 hidden md:block">
    <svg viewBox="0 0 400 160" fill="none" className="w-full h-full">
      <circle cx="200" cy="80" r="22" stroke="hsl(27 87% 54%)" strokeWidth="1.5" fill="rgba(232,146,42,0.04)" />
      <text x="200" y="84" textAnchor="middle" fill="hsl(27 87% 54%)" fontSize="11" fontFamily="Syne" fontWeight="700">
        SHV
      </text>

      {[
        { x: 60, y: 40, color: "hsl(27 87% 54%)" },
        { x: 200, y: 10, color: "hsl(12 72% 48%)" },
        { x: 340, y: 40, color: "hsl(12 72% 48%)" },
      ].map((node, i) => (
        <g key={i}>
          <line
            x1="200" y1="80"
            x2={node.x} y2={node.y}
            stroke={node.color}
            strokeWidth="1"
            opacity="0.25"
          />
          <circle r="3" fill={node.color} opacity="0.6">
            <animateMotion
              dur={`${2 + i * 0.5}s`}
              repeatCount="indefinite"
              path={`M200,80 L${node.x},${node.y}`}
            />
          </circle>
          <circle cx={node.x} cy={node.y} r="6" stroke={node.color} strokeWidth="1" fill="hsl(var(--background))" />
          <circle cx={node.x} cy={node.y} r="2.5" fill={node.color} opacity="0.5" />
        </g>
      ))}

      <circle cx="200" cy="80" r="28" stroke="hsl(27 87% 54%)" strokeWidth="0.5" opacity="0.2">
        <animate attributeName="r" values="28;36;28" dur="3s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.2;0.05;0.2" dur="3s" repeatCount="indefinite" />
      </circle>
    </svg>
  </div>
);

const placeholderLogos = Array.from({ length: 24 }, (_, i) => `Partner ${i + 1}`);

const MarqueeRow = ({ reverse }: { reverse?: boolean }) => {
  const logos = reverse ? [...placeholderLogos].reverse() : placeholderLogos;
  const items = [...logos, ...logos];

  return (
    <div className="relative overflow-hidden">
      <div className="absolute left-0 top-0 bottom-0 w-24 z-10 bg-gradient-to-r from-background to-transparent pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-24 z-10 bg-gradient-to-l from-background to-transparent pointer-events-none" />

      <div
        className={`flex gap-6 ${reverse ? "animate-marquee-reverse" : "animate-marquee"}`}
        style={{ width: "max-content" }}
      >
        {items.map((name, i) => (
          <div
            key={i}
            className="flex items-center justify-center px-6 py-3 glass rounded-lg min-w-[140px] shrink-0"
          >
            <span className="font-mono text-xs text-text-secondary tracking-wide whitespace-nowrap">
              {name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

const EcosystemSection = () => {
  const cardsRef = useRef<HTMLDivElement>(null);
  const inView = useInView(cardsRef, { once: true, margin: "-80px" });

  return (
    <section className="relative z-10 py-24 md:py-32">
      <div className="container mx-auto px-6">
        <div className="text-center mb-12 max-w-2xl mx-auto">
          <motion.span
            className="font-mono text-xs tracking-[0.3em] uppercase text-cyan block mb-4"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            Strategic Pillars
          </motion.span>
          <motion.h2
            className="font-display font-bold text-3xl md:text-5xl text-gradient mb-5"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            Powering Ventures Across Ecosystems
          </motion.h2>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2, duration: 0.8 }}
        >
          <ConnectionDiagram />
        </motion.div>

        <div ref={cardsRef} className="grid md:grid-cols-3 gap-6 mb-20">
          {partners.map((p, i) => (
            <motion.div
              key={i}
              className={`group glass rounded-xl border-t-2 ${p.borderClass} p-8 flex flex-col transition-all duration-300 hover:-translate-y-2 ${p.glowClass}`}
              initial={{ opacity: 0, y: 50 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.15 }}
            >
              <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-text-secondary mb-3">
                {p.label}
              </span>
              <h3 className="font-display font-bold text-2xl text-foreground mb-3">
                {p.title}
              </h3>
              <p className="font-body text-sm text-text-secondary leading-relaxed mb-6 flex-1">
                {p.description}
              </p>
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-surface border border-cyan/10">
                <span className={`w-2 h-2 rounded-full ${p.dotColor} animate-glow-pulse`} />
                <span className="font-mono text-[11px] text-foreground tracking-wide">
                  {p.role}
                </span>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="space-y-3">
          <motion.div
            className="text-center mb-8"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            <span className="font-mono text-xs tracking-[0.2em] uppercase text-text-secondary">
              Our Global Ecosystem Network
            </span>
          </motion.div>
          <MarqueeRow />
          <MarqueeRow reverse />
        </div>
      </div>
    </section>
  );
};

export default EcosystemSection;
