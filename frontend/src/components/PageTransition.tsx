import { useState } from "react";
import { m, useReducedMotion } from "framer-motion";
import { skipEntryAnimation } from "@/lib/hydration";

/** Short fade between routes. Kept brief because AnimatePresence waits for the exit before the next page. */
const PageTransition = ({ children }: { children: React.ReactNode }) => {
  const reduce = useReducedMotion();
  // Pre-rendered page: it is already visible, so the first frame must not fade it in from 0.
  const [skip] = useState(skipEntryAnimation);
  return (
    <m.div
      initial={reduce || skip ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduce ? { opacity: 1 } : { opacity: 0, y: -4 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </m.div>
  );
};

export default PageTransition;
