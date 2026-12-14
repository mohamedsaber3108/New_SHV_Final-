import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { useStats, type Stat } from "@/services/gateway";

/** Only real numbers: a stat with no value, or a value of zero, is never shown. */
export const visibleStats = (stats: Stat[]): Stat[] =>
  stats.filter((s) => typeof s.value === "number" && Number.isFinite(s.value) && s.value !== 0);

const AnimatedCounter = ({ value, prefix = "", suffix = "", inView }: { value: number; prefix?: string; suffix?: string; inView: boolean }) => {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? value : 0);

  useEffect(() => {
    if (reduce) {
      setShown(value);
      return;
    }
    if (!inView) return;
    const start = performance.now();
    const duration = 1200;
    let frame = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      setShown(value * (1 - Math.pow(1 - p, 3)));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, value, reduce]);

  const done = Number.isInteger(value) ? Math.round(shown) : Number(shown.toFixed(1));
  return (
    <span className="font-display text-4xl font-bold text-foreground md:text-5xl" aria-label={`${prefix}${value}${suffix}`}>
      <span aria-hidden="true">
        {prefix}
        {done.toLocaleString()}
        {suffix}
      </span>
    </span>
  );
};

/** Presentational: renders nothing when there is nothing real to show. */
export const StatsBarView = ({ stats }: { stats: Stat[] }) => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-50px" });
  const list = visibleStats(stats);
  if (list.length === 0) return null;

  return (
    <motion.div
      ref={ref}
      className="relative z-10 border-y border-border py-14"
      initial={{ opacity: 0 }}
      animate={inView ? { opacity: 1 } : {}}
      transition={{ duration: 0.6 }}
    >
      <div className="container mx-auto px-6">
        <dl className="grid grid-cols-2 gap-8 lg:grid-flow-col lg:auto-cols-fr lg:gap-0">
          {list.map((stat, i) => (
            <div
              key={stat.key}
              className={`flex flex-col items-center text-center ${i < list.length - 1 ? "lg:border-e lg:border-border" : ""}`}
            >
              <dd className="order-1">
                <AnimatedCounter value={stat.value} prefix={stat.prefix} suffix={stat.suffix} inView={inView} />
              </dd>
              <dt className="order-2 mt-2 font-body text-sm text-text-secondary">{stat.label}</dt>
            </div>
          ))}
        </dl>
      </div>
    </motion.div>
  );
};

/** Data-driven bar: verified stats from /api/v1/stats/ (or the static fallback). */
const StatsBar = () => {
  const { data } = useStats();
  return <StatsBarView stats={data ?? []} />;
};

export default StatsBar;
