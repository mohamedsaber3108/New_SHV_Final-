import { useRef, useEffect, useState } from "react";
import { motion, useInView } from "framer-motion";

const stats = [
  { value: 24, suffix: "+", label: "Portfolio Companies" },
  { value: 12, suffix: "", label: "Countries" },
  { value: 4, suffix: "", label: "Ecosystems" },
  { value: 50, prefix: "$", suffix: "M+", label: "Value Created" },
];

const Counter = ({ value, prefix = "", suffix = "", active }: { value: number; prefix?: string; suffix?: string; active: boolean }) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!active) return;
    let c = 0;
    const step = Math.max(1, Math.floor(1500 / value));
    const id = setInterval(() => { c++; setCount(c); if (c >= value) clearInterval(id); }, step);
    return () => clearInterval(id);
  }, [active, value]);
  return <span className="font-display font-bold text-3xl md:text-4xl text-gradient">{prefix}{count}{suffix}</span>;
};

const AboutMission = () => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section className="relative z-10 py-24 md:py-32" ref={ref}>
      <div className="container mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-16 items-start mb-20">
          <motion.h2
            className="font-display font-bold text-4xl md:text-5xl text-foreground leading-tight"
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            Our Mission
          </motion.h2>
          <motion.div
            className="space-y-5 font-body text-text-secondary leading-relaxed"
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15, duration: 0.5 }}
          >
            <p>
              We exist to bridge the gap between high-potential ventures and the resources they need to scale globally.
              Our model is built on the belief that great companies can emerge from any ecosystem — not just Silicon Valley.
            </p>
            <p>
              Through our customized investment approach, every startup in our portfolio receives a tailored support
              package — from cloud credits and SaaS tools to consulting hours and program access. We don't believe in
              one-size-fits-all.
            </p>
            <p>
              By partnering with ecosystem leaders like USAM, RAISE Summit, and Flowly AI, we ensure our founders
              gain access to networks, markets, and opportunities that accelerate their growth trajectory.
            </p>
          </motion.div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 border-t border-b border-cyan/10 py-12">
          {stats.map((s, i) => (
            <div key={i} className="text-center">
              <Counter value={s.value} prefix={(s as any).prefix} suffix={s.suffix} active={inView} />
              <span className="block font-body text-sm text-text-secondary mt-1">{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AboutMission;
