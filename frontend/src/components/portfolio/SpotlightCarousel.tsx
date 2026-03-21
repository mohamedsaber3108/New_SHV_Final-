import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight } from "lucide-react";
import type { PortfolioCompany } from "@/data/portfolioData";

const SpotlightCarousel = ({ companies }: { companies: PortfolioCompany[] }) => {
  const featured = companies.filter((c) => c.featured);
  const [idx, setIdx] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (featured.length === 0) return;
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          setIdx((i) => (i + 1) % featured.length);
          return 0;
        }
        return p + 2;
      });
    }, 100);
    return () => clearInterval(interval);
  }, [featured.length]);

  if (featured.length === 0) return null;
  const c = featured[idx];

  return (
    <div className="mb-16">
      <div className="flex items-center gap-2 mb-6">
        <span className="font-mono text-xs tracking-[0.2em] uppercase text-cyan">Featured Company</span>
        <div className="flex gap-1 ml-auto">
          {featured.map((_, i) => (
            <button
              key={i}
              onClick={() => { setIdx(i); setProgress(0); }}
              className={`w-8 h-1 rounded-full transition-colors ${i === idx ? "bg-cyan" : "bg-surface-high"}`}
            />
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={c.name}
          className="glass rounded-xl border-glow p-8 md:p-10 grid md:grid-cols-2 gap-8 items-center"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.35 }}
        >
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div
                className="w-14 h-14 rounded-xl flex items-center justify-center font-display font-bold text-lg"
                style={{ backgroundColor: `${c.color}18`, color: c.color }}
              >
                {c.name.slice(0, 2)}
              </div>
              <div>
                <h3 className="font-display font-bold text-2xl text-foreground">{c.name}</h3>
                <p className="font-body text-sm text-text-secondary">{c.desc}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 mt-4">
              <span className="px-3 py-1 rounded-full text-[11px] font-mono border border-cyan/20 text-cyan">{c.sector}</span>
              <span className="px-3 py-1 rounded-full text-[11px] font-mono bg-cyan/10 text-cyan">{c.stage}</span>
              <span className="font-body text-sm text-text-secondary">{c.flag} {c.country}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {[
              { label: "ARR", value: c.arr || "—" },
              { label: "Team Size", value: c.teamSize ? `${c.teamSize} people` : "—" },
              { label: "Total Raised", value: c.raised || "—" },
              { label: "Ecosystem", value: c.ecosystem || "—" },
            ].map((m) => (
              <div key={m.label} className="bg-surface rounded-lg p-4">
                <span className="font-mono text-[10px] tracking-widest uppercase text-text-secondary block mb-1">{m.label}</span>
                <span className="font-display font-bold text-lg text-foreground">{m.value}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Progress bar */}
      <div className="mt-3 h-0.5 rounded-full bg-surface-high overflow-hidden">
        <div className="h-full bg-cyan/50 transition-[width] duration-100" style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
};

export default SpotlightCarousel;
