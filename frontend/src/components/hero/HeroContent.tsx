import { Fragment, useRef, useState, useCallback } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { useT } from "@/i18n";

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
    transition: { delay: 0.05 + i * 0.05, duration: 0.4, ease: "easeOut" as const },
  }),
};

const AnimatedWords = ({ text, reduce }: { text: string; reduce: boolean }) => (
  <>
    {text.split(" ").map((word, i) => (
      // The real space between spans keeps the heading text intact for screen readers and copy/paste.
      <Fragment key={i}>
        <motion.span className="inline-block" custom={i} variants={wordVariants} initial={reduce ? false : "hidden"} animate="visible">
          {word}
        </motion.span>{" "}
      </Fragment>
    ))}
  </>
);

const PILLARS = ["programs", "implementation", "cohorts"] as const;

const focusRing =
  " btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const HeroContent = () => {
  const t = useT();
  const reduce = useReducedMotion() ?? false;
  return (
    <div className="flex flex-col justify-center z-10 max-w-2xl">
      <p className="mb-6 font-mono text-[11px] tracking-[0.35em] uppercase text-primary/80">{t("home.hero.eyebrow")}</p>

      <h1 className="font-display font-bold text-[38px] sm:text-5xl md:text-6xl lg:text-[64px] leading-[1.1] tracking-tight mb-8 text-foreground">
        <AnimatedWords text={t("home.hero.title")} reduce={reduce} />
      </h1>

      <motion.p
        className="font-body text-base md:text-lg text-muted-foreground leading-relaxed mb-10 max-w-xl"
        // Visible from the first paint (it is the page's largest text); only a soft rise.
        initial={reduce ? false : { y: 12 }}
        animate={{ y: 0 }}
        transition={{ delay: 0.15, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        {t("home.hero.sub")}
      </motion.p>

      <motion.div
        className="flex flex-wrap gap-4"
        initial={reduce ? false : { opacity: 0.4, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <MagneticButton
          to="/apply?type=startup"
          className={"inline-block px-8 py-3.5 rounded-lg bg-primary text-primary-foreground font-body font-medium text-sm tracking-wide hover:opacity-90 transition-opacity duration-300" + focusRing}
        >
          {t("home.hero.ctaStartup")}
        </MagneticButton>
        <MagneticButton
          to="/vendors#contact"
          className={"inline-block px-8 py-3.5 rounded-lg border border-primary/40 font-body text-sm tracking-wide text-primary hover:bg-primary/10 transition-colors duration-300" + focusRing}
        >
          {t("home.hero.ctaVendor")}
        </MagneticButton>
      </motion.div>

      <motion.ul
        className="mt-10 flex flex-wrap gap-2"
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.45, duration: 0.6 }}
      >
        {PILLARS.map((k, i) => (
          <li
            key={k}
            className="flex items-center gap-2 rounded-full border border-border bg-card/60 px-3 py-1 font-body text-xs text-text-secondary backdrop-blur"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-primary" style={{ opacity: 1 - i * 0.25 }} aria-hidden="true" />
            {t(`home.hero.pillars.${k}`)}
          </li>
        ))}
      </motion.ul>
    </div>
  );
};

export default HeroContent;
