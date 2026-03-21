import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";

const LoadingScreen = ({ onComplete }: { onComplete: () => void }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 2;
      });
    }, 30);
    const timer = setTimeout(onComplete, 2000);
    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, [onComplete]);

  const letters = ["S", "H", "V"];

  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background"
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
            transition={{ delay: i * 0.2, duration: 0.5 }}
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
          }}
          transition={{ ease: "linear" }}
        />
      </div>

      <motion.p
        className="mt-4 text-text-secondary font-mono text-xs tracking-widest uppercase"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
      >
        Initializing
      </motion.p>
    </motion.div>
  );
};

export default LoadingScreen;
