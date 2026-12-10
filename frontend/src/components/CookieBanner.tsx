import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Cookie } from "lucide-react";

const CONSENT_KEY = "shv_cookie_consent";

const CookieBanner = () => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem(CONSENT_KEY)) {
      const timer = setTimeout(() => setShow(true), 2000);
      return () => clearTimeout(timer);
    }
  }, []);

  const accept = () => {
    localStorage.setItem(CONSENT_KEY, "accepted");
    setShow(false);
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed bottom-4 left-4 right-4 md:left-auto md:right-6 md:max-w-sm z-50 glass rounded-xl p-4 border-glow"
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="flex items-start gap-3">
            <Cookie size={18} className="text-cyan shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-body text-xs text-text-secondary leading-relaxed">
                We use cookies to improve your experience. By continuing, you agree to our use of cookies.
              </p>
              <div className="flex gap-2 mt-3">
                <button
                  onClick={accept}
                  className="px-4 py-1.5 rounded-lg bg-cyan text-cyan-foreground font-body text-xs font-medium"
                >
                  Accept
                </button>
                <button
                  onClick={() => setShow(false)}
                  className="px-4 py-1.5 rounded-lg glass text-text-secondary font-body text-xs hover:text-foreground transition-colors"
                >
                  Dismiss
                </button>
              </div>
            </div>
            <button onClick={() => setShow(false)} aria-label="Close" className="text-text-secondary hover:text-foreground">
              <X size={14} aria-hidden="true" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CookieBanner;
