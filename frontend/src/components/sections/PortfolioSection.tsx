import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, X, Globe, TrendingUp } from "lucide-react";

const companies = [
  { name: "NeuralCart", desc: "AI-powered retail automation", sector: "AI", stage: "Seed", flag: "🇸🇦", country: "Saudi Arabia", color: "hsl(27 87% 54%)" },
  { name: "FinFlow", desc: "B2B payments infrastructure", sector: "FinTech", stage: "Series A", flag: "🇦🇪", country: "UAE", color: "hsl(12 72% 48%)" },
  { name: "GreenStack", desc: "Climate tech solutions", sector: "Climate", stage: "Pre-Seed", flag: "🇪🇬", country: "Egypt", color: "hsl(27 87% 54%)" },
  { name: "HealthBridge", desc: "Telemedicine platform", sector: "HealthTech", stage: "Seed", flag: "🇳🇬", country: "Nigeria", color: "hsl(12 72% 48%)" },
  { name: "EduVerse", desc: "Learning management system", sector: "EdTech", stage: "Seed", flag: "🇵🇰", country: "Pakistan", color: "hsl(12 72% 48%)" },
  { name: "DataHive", desc: "Enterprise data platform", sector: "SaaS", stage: "Series A", flag: "🇮🇳", country: "India", color: "hsl(27 87% 54%)" },
  { name: "CargoLink", desc: "Logistics optimization", sector: "Logistics", stage: "Seed", flag: "🇸🇦", country: "KSA", color: "hsl(12 72% 48%)" },
  { name: "MedSynth", desc: "Drug discovery AI", sector: "AI", stage: "Pre-Series A", flag: "🇺🇸", country: "USA", color: "hsl(12 72% 48%)" },
  { name: "PayRoute", desc: "Cross-border payments", sector: "FinTech", stage: "Seed", flag: "🇬🇭", country: "Ghana", color: "hsl(27 87% 54%)" },
  { name: "BuildOS", desc: "Construction SaaS", sector: "SaaS", stage: "Seed", flag: "🇧🇷", country: "Brazil", color: "hsl(12 72% 48%)" },
  { name: "AgriPulse", desc: "AgriTech insights", sector: "AgriTech", stage: "Pre-Seed", flag: "🇰🇪", country: "Kenya", color: "hsl(27 87% 54%)" },
  { name: "VaultAI", desc: "AI security layer", sector: "AI", stage: "Seed", flag: "🇩🇪", country: "Germany", color: "hsl(12 72% 48%)" },
];

const filters = ["All", "SaaS", "AI", "FinTech", "HealthTech", "EdTech", "Climate"];

const sectorColors: Record<string, string> = {
  AI: "border-cyan/25 text-cyan",
  FinTech: "border-purple/25 text-purple",
  Climate: "border-cyan/20 text-cyan",
  HealthTech: "border-purple/20 text-purple",
  EdTech: "border-cyan/25 text-cyan",
  SaaS: "border-purple/20 text-purple",
  Logistics: "border-cyan/20 text-cyan",
  AgriTech: "border-cyan/20 text-cyan",
  "AI/Health": "border-cyan/25 text-cyan",
  "AI/Security": "border-purple/25 text-purple",
};

const stageColors: Record<string, string> = {
  "Pre-Seed": "bg-surface text-text-secondary",
  Seed: "bg-cyan/10 text-cyan",
  "Pre-Series A": "bg-purple/10 text-purple",
  "Series A": "bg-cyan/10 text-cyan",
};

const InitialsAvatar = ({ name, color }: { name: string; color: string }) => {
  const initials = name.slice(0, 2).toUpperCase();
  return (
    <div
      className="w-12 h-12 rounded-xl flex items-center justify-center font-display font-bold text-sm"
      style={{ backgroundColor: `${color}15`, color }}
    >
      {initials}
    </div>
  );
};

const CompanySheet = ({
  company,
  onClose,
}: {
  company: (typeof companies)[0] | null;
  onClose: () => void;
}) => {
  if (!company) return null;
  return (
    <motion.div
      className="fixed inset-0 z-50 flex justify-end"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="absolute inset-0 bg-background/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        className="relative w-full max-w-md h-full bg-surface border-l border-cyan/10 p-8 overflow-y-auto"
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
      >
        <button onClick={onClose} className="absolute top-6 right-6 text-text-secondary hover:text-foreground transition-colors">
          <X size={20} />
        </button>

        <div className="mt-4">
          <InitialsAvatar name={company.name} color={company.color} />
          <h3 className="font-display font-bold text-2xl text-foreground mt-4">{company.name}</h3>
          <p className="font-body text-text-secondary mt-2">{company.desc}</p>

          <div className="flex gap-2 mt-4">
            <span className={`px-3 py-1 rounded-full text-[11px] font-mono border ${sectorColors[company.sector] || "border-cyan/25 text-cyan"}`}>
              {company.sector}
            </span>
            <span className={`px-3 py-1 rounded-full text-[11px] font-mono ${stageColors[company.stage]}`}>
              {company.stage}
            </span>
          </div>

          <div className="mt-6 space-y-4">
            <div className="flex items-center gap-3 text-sm text-text-secondary">
              <Globe size={16} className="text-cyan" />
              <span>{company.flag} {company.country}</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-text-secondary">
              <TrendingUp size={16} className="text-cyan" />
              <span>{company.stage} Stage</span>
            </div>
          </div>

          <div className="mt-8 glass rounded-xl p-6 border-glow">
            <h4 className="font-display font-semibold text-foreground mb-2">About</h4>
            <p className="font-body text-sm text-text-secondary leading-relaxed">
              {company.name} is building the future of {company.sector.toLowerCase()} from {company.country}.
              As part of the SHV portfolio, they receive customized support including cloud credits,
              consulting hours, and ecosystem access.
            </p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

const PortfolioSection = () => {
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState<(typeof companies)[0] | null>(null);

  const filtered = filter === "All" ? companies : companies.filter((c) => c.sector === filter);

  return (
    <section className="relative z-10 py-24 md:py-32">
      <div className="container mx-auto px-6">
        <div className="text-center mb-10 max-w-2xl mx-auto">
          <motion.span
            className="font-mono text-xs tracking-[0.3em] uppercase text-cyan block mb-4"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            Portfolio
          </motion.span>
          <motion.h2
            className="font-display font-bold text-3xl md:text-5xl text-gradient mb-5"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            Companies We've Built & Backed
          </motion.h2>
        </div>

        <motion.div
          className="flex flex-wrap justify-center gap-2 mb-12"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
        >
          {filters.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg font-mono text-xs tracking-wide transition-all duration-200 ${
                filter === f
                  ? "bg-gradient-to-r from-cyan to-purple text-cyan-foreground"
                  : "glass text-text-secondary hover:text-foreground"
              }`}
            >
              {f}
            </button>
          ))}
        </motion.div>

        <motion.div layout className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 mb-12">
          <AnimatePresence mode="popLayout">
            {filtered.map((c) => (
              <motion.div
                key={c.name}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3 }}
                className="group glass rounded-xl p-6 cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_24px_rgba(232,146,42,0.05)] relative overflow-hidden"
                onClick={() => setSelected(c)}
              >
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                  style={{ background: `linear-gradient(135deg, ${c.color}08, transparent)` }}
                />

                <div className="relative z-10">
                  <div className="flex items-start justify-between mb-4">
                    <InitialsAvatar name={c.name} color={c.color} />
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono ${stageColors[c.stage]}`}>
                      {c.stage}
                    </span>
                  </div>

                  <h3 className="font-display font-bold text-foreground mb-1">{c.name}</h3>
                  <p className="font-body text-xs text-text-secondary mb-3">{c.desc}</p>

                  <div className="flex items-center justify-between">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono border ${sectorColors[c.sector] || "border-cyan/25 text-cyan"}`}>
                      {c.sector}
                    </span>
                    <span className="font-body text-[11px] text-text-secondary">
                      {c.flag} {c.country}
                    </span>
                  </div>

                  <div className="mt-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <span className="inline-flex items-center gap-1 text-cyan font-mono text-xs">
                      View Company <ArrowRight size={12} />
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        <div className="text-center">
          <Link
            to="/portfolio"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg glass border-glow font-body text-sm text-cyan hover:shadow-[0_0_20px_rgba(232,146,42,0.1)] transition-all duration-300"
          >
            View Full Portfolio <ArrowRight size={16} />
          </Link>
        </div>
      </div>

      <AnimatePresence>
        {selected && <CompanySheet company={selected} onClose={() => setSelected(null)} />}
      </AnimatePresence>
    </section>
  );
};

export default PortfolioSection;
