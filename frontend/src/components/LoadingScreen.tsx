import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { useT } from "@/i18n";

/** How long the intro shows (was 2000 ms). Shown once per browser session. */
export const LOADING_MS = 1000;

const LoadingScreen = ({ onComplete }: { onComplete: () => void }) => {
  const t = useT();
  // The bar fills with one CSS transition instead of ~60 React re-renders.
  const [filled, setFilled] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setFilled(true));
    const timer = setTimeout(onComplete, LOADING_MS);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [onComplete]);
  const progress = filled ? 100 : 0;

  const letters = ["S", "H", "V"];

  return (
    <motion.div
      className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-background"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex gap-4 mb-12">
        {letters.map((letter, i) => (
          <motion.span
            key={letter}
            className="text-6xl md:text-8xl font-display font-800 text-cyan"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1, duration: 0.3 }}
            style={{
              textShadow: "0 0 40px rgba(232,146,42,0.35), 0 0 80px rgba(217,81,43,0.15)",
            }}
          >
            {letter}
          </motion.span>
        ))}
      </div>

      <div className="w-64 h-1 rounded-full overflow-hidden bg-primary/10">
        <motion.div
          className="h-full rounded-full"
          style={{
            background: "linear-gradient(90deg, #E8922A, #D9512B, #E8922A)",
            width: `${progress}%`,
            transition: `width ${LOADING_MS * 0.9}ms linear`,
          }}
        />
      </div>

      <motion.p
        className="mt-4 text-text-secondary font-mono text-xs tracking-widest uppercase"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        {t("common.loading")}
      </motion.p>
    </motion.div>
  );
};

export default LoadingScreen;
