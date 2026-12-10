import { motion } from "framer-motion";
import { useT } from "@/i18n";

const ScrollIndicator = () => {
  const t = useT();
  return (
  <motion.div
    className="absolute bottom-8 start-1/2 ltr:-translate-x-1/2 rtl:translate-x-1/2 flex flex-col items-center gap-2 z-10"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    transition={{ delay: 2.5, duration: 0.5 }}
  >
    <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-text-secondary">
      {t("home.scroll")}
    </span>
    <motion.div
      className="w-px bg-gradient-to-b from-cyan to-transparent"
      initial={{ height: 0 }}
      animate={{ height: 40 }}
      transition={{ delay: 2.8, duration: 0.8 }}
    />
    <motion.svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      className="text-cyan"
      animate={{ y: [0, 6, 0] }}
      transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
    >
      <path d="M1 4L6 9L11 4" stroke="currentColor" strokeWidth="1.5" fill="none" />
    </motion.svg>
  </motion.div>
);
};

export default ScrollIndicator;
