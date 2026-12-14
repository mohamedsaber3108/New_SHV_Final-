import { motion } from "framer-motion";

interface Orb {
  cssColor: string;
  lightColor: string;
  size: number;
  top?: string;
  left?: string;
  bottom?: string;
  right?: string;
  duration: number;
}

const orbs: Orb[] = [
  {
    cssColor: "hsl(var(--primary) / 0.05)",
    lightColor: "hsl(27 87% 54% / 0.12)",
    size: 600,
    top: "5%",
    left: "5%",
    duration: 20,
  },
  {
    cssColor: "hsl(var(--secondary) / 0.04)",
    lightColor: "hsl(30 60% 60% / 0.10)",
    size: 800,
    bottom: "5%",
    right: "5%",
    duration: 25,
  },
  {
    cssColor: "hsl(var(--secondary) / 0.03)",
    lightColor: "hsl(27 70% 55% / 0.08)",
    size: 400,
    top: "10%",
    left: "40%",
    duration: 18,
  },
];

const GradientOrbs = () => {
  return (
    <div className="fixed inset-0 z-[1] pointer-events-none overflow-hidden gradient-orbs-container">
      {orbs.map((orb, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full gradient-orb"
          style={{
            width: orb.size,
            height: orb.size,
            top: orb.top,
            left: orb.left,
            bottom: orb.bottom,
            right: orb.right,
            filter: "blur(80px)",
            // Own compositor layer: the drift animation moves the blurred layer instead of re-blurring.
            willChange: "transform",
          }}
          animate={{
            x: [0, 30, -20, 0],
            y: [0, -25, 15, 0],
          }}
          transition={{
            duration: orb.duration,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          {/* Dark mode orb */}
          <div
            className="absolute inset-0 rounded-full dark-orb"
            style={{
              background: `radial-gradient(circle, ${orb.cssColor}, transparent 70%)`,
            }}
          />
          {/* Light mode orb — warmer, more visible */}
          <div
            className="absolute inset-0 rounded-full light-orb"
            style={{
              background: `radial-gradient(circle, ${orb.lightColor}, transparent 70%)`,
            }}
          />
        </motion.div>
      ))}
    </div>
  );
};

export default GradientOrbs;
