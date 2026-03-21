import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";

const stats = [
  { value: 24, suffix: "+", label: "Portfolio Companies" },
  { value: 12, suffix: "", label: "Countries Reached" },
  { value: 4, suffix: "", label: "Active Ecosystems" },
  { value: 50, prefix: "$", suffix: "M+", label: "Total Value Created" },
];

const AnimatedCounter = ({
  value,
  prefix = "",
  suffix = "",
  inView,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  inView: boolean;
}) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const duration = 1500;
    const step = Math.max(1, Math.floor(duration / value));
    const timer = setInterval(() => {
      start += 1;
      setCount(start);
      if (start >= value) clearInterval(timer);
    }, step);
    return () => clearInterval(timer);
  }, [inView, value]);

  return (
    <span className="font-display font-bold text-4xl md:text-5xl text-gradient">
      {prefix}
      {count}
      {suffix}
    </span>
  );
};

const StatsBar = () => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-50px" });

  return (
    <motion.div
      ref={ref}
      className="relative z-10 py-16 border-t border-b border-cyan/10"
      initial={{ opacity: 0 }}
      animate={inView ? { opacity: 1 } : {}}
      transition={{ duration: 0.6 }}
    >
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-0">
          {stats.map((stat, i) => (
            <div
              key={i}
              className={`flex flex-col items-center text-center ${
                i < stats.length - 1 ? "lg:border-r lg:border-cyan/15" : ""
              }`}
            >
              <AnimatedCounter
                value={stat.value}
                prefix={(stat as any).prefix}
                suffix={stat.suffix}
                inView={inView}
              />
              <span className="font-body text-sm text-text-secondary mt-2">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export default StatsBar;
