import { useMemo } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import SEO from "@/components/SEO";
import { useT } from "@/i18n";

const NotFound = () => {
  const t = useT();
  const particles = useMemo(() =>
    Array.from({ length: 30 }, (_, i) => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 3,
      size: 1 + Math.random() * 2,
    })),
  []);

  return (
    <>
      <SEO title={t("notFound.title")} description={t("notFound.body")} noindex />
      <div className="min-h-[70vh] flex items-center justify-center relative overflow-hidden">
        {/* Floating particles */}
        {particles.map((p, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full bg-cyan"
            style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.size, height: p.size }}
            animate={{ y: [0, -20, 0], opacity: [0.1, 0.4, 0.1] }}
            transition={{ duration: 3 + p.delay, repeat: Infinity, delay: p.delay }}
          />
        ))}

        <motion.div
          className="text-center relative z-10 px-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <motion.span
            className="font-display font-extrabold text-[120px] md:text-[180px] text-gradient leading-none block"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            404
          </motion.span>
          <h1 className="font-display font-bold text-2xl md:text-3xl text-foreground mb-3 -mt-4">
            {t("notFound.title")}
          </h1>
          <p className="font-body text-text-secondary mb-8 max-w-md mx-auto">
            {t("notFound.body")}
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-cyan text-cyan-foreground font-body text-sm font-medium hover:shadow-[0_0_30px_hsl(var(--cyan)/0.3)] transition-shadow"
          >
            <ArrowLeft size={14} aria-hidden="true" className="rtl:-scale-x-100" /> {t("notFound.home")}
          </Link>
        </motion.div>
      </div>
    </>
  );
};

export default NotFound;
