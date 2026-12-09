import { useMemo, useState } from "react";
import SEO from "@/components/SEO";
import PageHero from "@/components/sections/PageHero";
import Section from "@/components/sections/Section";
import PortfolioEmpty from "@/components/portfolio/PortfolioEmpty";
import PortfolioGrid from "@/components/portfolio/PortfolioGrid";
import { useI18n } from "@/i18n";
import { usePortfolio } from "@/services/content";

/** Companies come only from the admin (Site content > Portfolio companies, published). */
const PortfolioPage = () => {
  const { t } = useI18n();
  const { data: companies = [], isLoading } = usePortfolio();
  const [sector, setSector] = useState("");
  const sectors = useMemo(() => [...new Set(companies.map((c) => c.sector).filter(Boolean))].sort(), [companies]);
  const shown = sector ? companies.filter((c) => c.sector === sector) : companies;

  if (isLoading) return <div className="min-h-[60vh]" aria-busy="true" />;

  if (companies.length === 0) {
    return (
      <div>
        <SEO page="portfolio" path="/portfolio" />
        <PortfolioEmpty variant="page" />
      </div>
    );
  }

  return (
    <div>
      <SEO page="portfolio" path="/portfolio" />
      <PageHero eyebrow={t("nav.portfolio")} title={t("portfolio.title")} />
      <Section>
        {sectors.length > 1 && (
          <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label={t("portfolio.filter")}>
            {["", ...sectors].map((s) => (
              <button
                key={s || "all"}
                type="button"
                aria-pressed={sector === s}
                onClick={() => setSector(s)}
                className={`rounded-full border px-4 py-1.5 font-body text-sm transition-colors ${
                  sector === s ? "border-primary text-primary" : "border-border text-text-secondary hover:text-foreground"
                }`}
              >
                {s || t("portfolio.all")}
              </button>
            ))}
          </div>
        )}
        <PortfolioGrid companies={shown} />
      </Section>
    </div>
  );
};

export default PortfolioPage;
