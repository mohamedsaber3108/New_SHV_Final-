import { motion, useReducedMotion } from "framer-motion";
import { useStats } from "@/services/gateway";
import { visibleStats } from "./StatsBar";

// Corner slots around the globe. Cards fill them in order, one per verified stat.
const SLOTS = [
  { top: "8%", insetInlineEnd: "5%", delay: 0 },
  { bottom: "25%", insetInlineEnd: "0%", delay: 0.4 },
  { bottom: "10%", insetInlineStart: "5%", delay: 0.8 },
  { top: "20%", insetInlineStart: "0%", delay: 1.2 },
];

/** Floating stat chips. Shows only verified stats from the API; renders nothing when there are none. */
const FloatingCards = () => {
  const reduce = useReducedMotion();
  const { data } = useStats();
  const stats = visibleStats(data ?? []).slice(0, SLOTS.length);
  if (stats.length === 0) return null;

  return (
    <>
      {stats.map((stat, i) => {
        const { delay, ...position } = SLOTS[i];
        return (
          <motion.div
            key={stat.key}
            className="absolute glass border-glow rounded-xl px-4 py-3 z-20"
            style={position}
            initial={reduce ? false : { opacity: 0, scale: 0.8 }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, scale: 1, y: [0, -8, 0] }}
            transition={{
              opacity: { delay: 1 + delay * 0.3, duration: 0.5 },
              scale: { delay: 1 + delay * 0.3, duration: 0.5 },
              y: { delay: 2 + delay * 0.3, duration: 3 + i * 0.5, repeat: Infinity, ease: "easeInOut" },
            }}
          >
            <div className="font-display font-bold text-lg text-foreground">
              {stat.prefix}
              {stat.value.toLocaleString()}
              {stat.suffix}
            </div>
            <div className="font-body text-[11px] text-text-secondary whitespace-nowrap">{stat.label}</div>
          </motion.div>
        );
      })}
    </>
  );
};

export default FloatingCards;
