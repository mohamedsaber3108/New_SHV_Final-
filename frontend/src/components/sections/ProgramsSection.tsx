import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { Check, Sparkles } from "lucide-react";

const ConstellationBg = () => {
  const dots = useMemo(() => {
    const arr: { x: number; y: number; delay: number }[] = [];
    for (let i = 0; i < 40; i++) {
      arr.push({ x: Math.random() * 100, y: Math.random() * 100, delay: Math.random() * 3 });
    }
    return arr;
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {dots.map((d, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 rounded-full bg-cyan"
          style={{ left: `${d.x}%`, top: `${d.y}%` }}
          animate={{ opacity: [0.03, 0.2, 0.03] }}
          transition={{ duration: 2 + d.delay, repeat: Infinity, delay: d.delay }}
        />
      ))}
    </div>
  );
};

const TARGET = new Date("2025-03-15T00:00:00Z").getTime();

const useCountdown = () => {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const diff = Math.max(0, TARGET - now);
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  return { d, h, m, s };
};

const CountdownBlock = ({ value, label }: { value: number; label: string }) => (
  <div className="flex flex-col items-center">
    <span className="font-display font-bold text-3xl md:text-4xl text-gradient tabular-nums">
      {String(value).padStart(2, "0")}
    </span>
    <span className="font-mono text-[10px] tracking-widest uppercase text-text-secondary mt-1">
      {label}
    </span>
  </div>
);

const features = [
  "Cloud Credits up to $500K",
  "Consulting Hours",
  "SaaS Toolkit",
  "Program Access",
  "Network Introductions",
  "Optional Cash Component",
];

const ProgramsSection = () => {
  const { d, h, m, s } = useCountdown();

  return (
    <section className="relative z-10 py-24 md:py-32">
      <div className="container mx-auto px-6">
        <motion.div
          className="relative glass rounded-2xl p-8 md:p-14 overflow-hidden border-glow"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <ConstellationBg />

          <div className="relative z-10 grid md:grid-cols-2 gap-12 items-center">
            <div>
              <span className="font-mono text-xs tracking-[0.3em] uppercase text-text-secondary block mb-4">
                Seasonal Investment Programs
              </span>

              <motion.span
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan/10 border border-cyan/15 font-mono text-xs text-cyan mb-6"
                animate={{ boxShadow: ["0 0 0px rgba(232,146,42,0)", "0 0 16px rgba(232,146,42,0.15)", "0 0 0px rgba(232,146,42,0)"] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Sparkles size={12} />
                Coming Soon
              </motion.span>

              <h2 className="font-display font-bold text-3xl md:text-4xl text-foreground mb-4">
                SHV Cohort Program
              </h2>
              <p className="font-body text-text-secondary leading-relaxed mb-8">
                Quarterly cohorts where we invest non-dilutively via credits, cloud,
                consulting, and programs. Apply early, build faster.
              </p>

              <ul className="space-y-3 mb-8">
                {features.map((f) => (
                  <li key={f} className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-cyan/10 flex items-center justify-center shrink-0">
                      <Check size={12} className="text-cyan" />
                    </div>
                    <span className="font-body text-sm text-text-secondary">{f}</span>
                  </li>
                ))}
              </ul>

              <motion.button
                className="px-8 py-3.5 rounded-lg bg-gradient-to-r from-cyan to-purple text-cyan-foreground font-body font-medium text-sm tracking-wide"
                whileHover={{ boxShadow: "0 0 24px rgba(232,146,42,0.2)" }}
                whileTap={{ scale: 0.97 }}
              >
                Join Waitlist
              </motion.button>
            </div>

            <div className="flex flex-col items-center">
              <span className="font-mono text-xs tracking-[0.2em] uppercase text-text-secondary mb-6">
                Next Cohort Launches In
              </span>

              <div className="flex gap-6 md:gap-8">
                <CountdownBlock value={d} label="Days" />
                <span className="font-display text-3xl text-text-secondary self-start mt-1">:</span>
                <CountdownBlock value={h} label="Hours" />
                <span className="font-display text-3xl text-text-secondary self-start mt-1">:</span>
                <CountdownBlock value={m} label="Min" />
                <span className="font-display text-3xl text-text-secondary self-start mt-1">:</span>
                <CountdownBlock value={s} label="Sec" />
              </div>

              <div className="mt-10 w-full max-w-xs">
                <div className="h-px w-full bg-gradient-to-r from-transparent via-cyan/20 to-transparent mb-4" />
                <p className="font-body text-xs text-text-secondary text-center">
                  Early applicants get priority access to credits and mentorship allocation.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default ProgramsSection;
