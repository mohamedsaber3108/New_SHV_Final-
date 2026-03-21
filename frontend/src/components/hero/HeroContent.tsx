import { useRef, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const MagneticButton = ({
  children,
  className,
  to,
}: {
  children: React.ReactNode;
  className?: string;
  to: string;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) * 0.25;
      const dy = (e.clientY - cy) * 0.25;
      const maxD = 15;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const scale = dist > maxD ? maxD / dist : 1;
      setOffset({ x: dx * scale, y: dy * scale });
    },
    []
  );

  const handleMouseLeave = useCallback(() => {
    setOffset({ x: 0, y: 0 });
  }, []);

  return (
    <div ref={ref} onMouseMove={handleMouseMove} onMouseLeave={handleMouseLeave}>
      <motion.div
        animate={{ x: offset.x, y: offset.y }}
        transition={{ type: "spring", damping: 15, stiffness: 200 }}
      >
        <Link to={to} className={className}>
          {children}
        </Link>
      </motion.div>
    </div>
  );
};

const wordVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.6 + i * 0.1, duration: 0.5, ease: "easeOut" as const },
  }),
};

const AnimatedWords = ({
  text,
  startIndex,
  className,
}: {
  text: string;
  startIndex: number;
  className?: string;
}) => (
  <span className={className}>
    {text.split(" ").map((word, i) => (
      <motion.span
        key={i}
        className="inline-block mr-[0.3em]"
        custom={startIndex + i}
        variants={wordVariants}
        initial="hidden"
        animate="visible"
      >
        {word}
      </motion.span>
    ))}
  </span>
);

const BlinkingCursor = () => (
  <motion.span
    className="inline-block w-[2px] h-[1em] bg-cyan ml-1 align-middle"
    animate={{ opacity: [1, 0, 1] }}
    transition={{ duration: 1, repeat: Infinity }}
  />
);

const HeroContent = () => {
  return (
    <div className="flex flex-col justify-center z-10 max-w-2xl">
      <motion.div
        className="mb-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.5 }}
      >
        <span className="font-mono text-[11px] tracking-[0.35em] uppercase text-primary/80">
          Venture Studio × Venture Lab
        </span>
        <BlinkingCursor />
      </motion.div>

      <h1 className="font-display font-bold text-[52px] md:text-[78px] lg:text-[96px] leading-[1.02] tracking-tight mb-8">
        <AnimatedWords text="Where Ecosystems" startIndex={0} className="text-foreground block" />
        <AnimatedWords text="Converge," startIndex={2} className="text-primary italic block" />
        <AnimatedWords text="Ventures Are Born" startIndex={3} className="text-foreground block" />
      </h1>

      <motion.p
        className="font-body text-base md:text-lg text-muted-foreground leading-relaxed mb-10 max-w-xl"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2, duration: 0.6 }}
      >
        We build, invest & scale startups across borders.{" "}
        <span className="text-primary font-medium">Sector-agnostic.</span>{" "}
        <span className="text-foreground/80 font-medium">Community-driven.</span>{" "}
        <span className="text-primary font-medium">Impact-first.</span>
      </motion.p>

      <motion.div
        className="flex flex-wrap gap-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.5, duration: 0.5 }}
      >
        <MagneticButton
          to="/portfolio"
          className="inline-block px-8 py-3.5 rounded-lg bg-gradient-to-r from-cyan via-blue to-purple text-cyan-foreground font-body font-medium text-sm tracking-wide hover:shadow-[0_0_24px_rgba(232,146,42,0.2)] transition-shadow duration-300"
        >
          Explore Our Portfolio
        </MagneticButton>
        <MagneticButton
          to="/apply"
          className="inline-block px-8 py-3.5 rounded-lg glass border-glow font-body text-sm tracking-wide text-cyan hover:shadow-[0_0_20px_rgba(232,146,42,0.12)] transition-shadow duration-300"
        >
          Apply for Investment
        </MagneticButton>
      </motion.div>
    </div>
  );
};

export default HeroContent;
