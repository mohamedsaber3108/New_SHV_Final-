import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface RevealProps {
  children: ReactNode;
  /** Seconds to wait before this item starts. Use i * 0.08 for a stagger. */
  delay?: number;
  /** Pixels to rise from. 0 = fade only. */
  y?: number;
  className?: string;
  as?: "div" | "li" | "section";
}

/**
 * Fades and lifts its children in once, when they scroll into view.
 * Reduced motion: renders in place with no animation.
 * The rule for every scroll animation on the site lives in docs/ui/MOTION.md.
 */
const Reveal = ({ children, delay = 0, y = 18, className, as = "div" }: RevealProps) => {
  const reduce = useReducedMotion();
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Tag>
  );
};

export default Reveal;
