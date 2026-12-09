import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight } from "lucide-react";
import SEO from "@/components/SEO";
import PortfolioEmpty from "@/components/portfolio/PortfolioEmpty";
import { companies, sectors, stages, regions } from "@/data/portfolioData";
import SpotlightCarousel from "@/components/portfolio/SpotlightCarousel";
import PortfolioMap from "@/components/portfolio/PortfolioMap";

const sectorColors: Record<string, string> = {
  AI: "border-cyan/25 text-cyan",
  FinTech: "border-purple/25 text-purple",
  Climate: "border-cyan/20 text-cyan",
  HealthTech: "border-purple/20 text-purple",
  EdTech: "border-cyan/25 text-cyan",
  SaaS: "border-purple/20 text-purple",
  Logistics: "border-cyan/20 text-cyan",
  AgriTech: "border-cyan/20 text-cyan",
  DeepTech: "border-purple/25 text-purple",
  Security: "border-cyan/20 text-cyan",
};

const stageColors: Record<string, string> = {
  "Pre-Seed": "bg-surface-high text-text-secondary",
  Seed: "bg-cyan/10 text-cyan",
  "Pre-Series A": "bg-purple/10 text-purple",
  "Series A": "bg-cyan/10 text-cyan",
};

const FilterPill = ({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) => (
  <button
    onClick={onClick}
    className={`px-3 py-1.5 rounded-lg font-mono text-[11px] tracking-wide transition-all duration-200 whitespace-nowrap ${
      active ? "bg-gradient-to-r from-cyan to-purple text-cyan-foreground" : "glass text-text-secondary hover:text-foreground"
    }`}
  >
    {label}
  </button>
);

const PortfolioPage = () => {
  const [sector, setSector] = useState("All");
  const [stage, setStage] = useState("All");
  const [region, setRegion] = useState("All");
  const [sticky, setSticky] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      if (filterRef.current) {
        setSticky(filterRef.current.getBoundingClientRect().top <= 64);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const filtered = companies.filter((c) => {
    if (sector !== "All" && c.sector !== sector) return false;
    if (stage !== "All" && c.stage !== stage) return false;
    if (region !== "All" && c.region !== region) return false;
    return true;
  });

  if (companies.length === 0) {
    return (
      <div>
        <SEO title="Portfolio" description="Our first SHV cohort is forming. Apply to be part of it." path="/portfolio" />
        <PortfolioEmpty variant="page" />
      </div>
    );
  }

  return (
    <div>
      <SEO
        title="Portfolio"
        description={`Explore our portfolio of ${companies.length} companies across ${new Set(companies.map((c) => c.country)).size} countries.`}
        path="/portfolio"
      />
      <section className="relative pt-12 pb-16 overflow-hidden">
        <div className="container mx-auto px-6 relative z-10">
          <motion.h1
            className="font-display font-extrabold text-4xl md:text-6xl text-gradient mb-6"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            Our Portfolio
          </motion.h1>
          <motion.div
            className="flex flex-wrap gap-6 font-body text-text-secondary"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <span><strong className="text-foreground font-display">{companies.length}</strong> Companies</span>
            <span className="text-cyan/25">|</span>
            <span><strong className="text-foreground font-display">{new Set(companies.map((c) => c.country)).size}</strong> Countries</span>
            <span className="text-cyan/25">|</span>
            <span><strong className="text-foreground font-display">{new Set(companies.map(c => c.sector)).size}</strong> Sectors</span>
          </motion.div>
        </div>
      </section>

      <div className="container mx-auto px-6">
        <SpotlightCarousel companies={companies} />
      </div>

      <div
        ref={filterRef}
        className={`sticky top-16 z-30 transition-all duration-200 ${
          sticky ? "glass border-b border-cyan/10 py-3" : "py-4"
        }`}
      >
        <div className="container mx-auto px-6 space-y-2">
          <div className="flex flex-wrap gap-2">
            <span className="font-mono text-[10px] tracking-widest uppercase text-text-secondary self-center mr-2">Sector</span>
            {sectors.map((s) => (
              <FilterPill key={s} label={s} active={sector === s} onClick={() => setSector(s)} />
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="font-mono text-[10px] tracking-widest uppercase text-text-secondary self-center mr-2">Stage</span>
            {stages.map((s) => (
              <FilterPill key={s} label={s} active={stage === s} onClick={() => setStage(s)} />
            ))}
            <span className="font-mono text-[10px] tracking-widest uppercase text-text-secondary self-center mx-2">Region</span>
            {regions.map((r) => (
              <FilterPill key={r} label={r} active={region === r} onClick={() => setRegion(r)} />
            ))}
          </div>
        </div>
      </div>

      <section className="container mx-auto px-6 py-12">
        <motion.div layout className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <AnimatePresence mode="popLayout">
            {filtered.map((c) => (
              <motion.div
                key={c.name}
                layout
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.3 }}
                className="group glass rounded-xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_24px_rgba(232,146,42,0.06)] relative overflow-hidden"
              >
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                  style={{ background: `linear-gradient(135deg, ${c.color}08, transparent)` }}
                />
                <div className="relative z-10">
                  <div className="flex items-start justify-between mb-4">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center font-display font-bold text-sm"
                      style={{ backgroundColor: `${c.color}15`, color: c.color }}
                    >
                      {c.name.slice(0, 2)}
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono ${stageColors[c.stage] || "bg-surface-high text-text-secondary"}`}>
                      {c.stage}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-foreground mb-1">{c.name}</h3>
                  <p className="font-body text-xs text-text-secondary mb-3">{c.desc}</p>
                  <div className="flex items-center justify-between">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono border ${sectorColors[c.sector] || "border-cyan/25 text-cyan"}`}>
                      {c.sector}
                    </span>
                    <span className="font-body text-[11px] text-text-secondary">{c.flag} {c.country}</span>
                  </div>
                  <div className="mt-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <span className="inline-flex items-center gap-1 text-cyan font-mono text-xs cursor-pointer">
                      Learn More <ArrowRight size={12} />
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {filtered.length === 0 && (
          <div className="text-center py-20">
            <p className="font-body text-text-secondary">No companies match the current filters.</p>
          </div>
        )}
      </section>

      <section className="container mx-auto px-6 pb-24">
        <PortfolioMap companies={companies} />
      </section>
    </div>
  );
};

export default PortfolioPage;
