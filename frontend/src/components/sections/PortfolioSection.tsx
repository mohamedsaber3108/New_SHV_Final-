import { Link } from "react-router-dom";
import PortfolioEmpty from "@/components/portfolio/PortfolioEmpty";
import PortfolioGrid from "@/components/portfolio/PortfolioGrid";
import { useI18n } from "@/i18n";
import { usePortfolio } from "@/services/content";
import Section from "./Section";
import SectionHeader from "./SectionHeader";

/** Home portfolio band: up to six published companies, or the "first cohort is forming" note. */
const PortfolioSection = () => {
  const { t } = useI18n();
  const { data: companies = [], isLoading, isError } = usePortfolio();
  if (isLoading) return null;
  // On Home a failed load falls back to the closing call to action instead of an error box.
  if (isError || companies.length === 0) return <PortfolioEmpty variant="band" />;
  const featured = [...companies].sort((a, b) => Number(b.featured) - Number(a.featured)).slice(0, 6);
  return (
    <Section labelledBy="home-portfolio">
      <SectionHeader eyebrow={t("nav.portfolio")} title={<span id="home-portfolio">{t("portfolio.title")}</span>} />
      <div className="mt-8">
        <PortfolioGrid companies={featured} />
      </div>
      <Link to="/portfolio" className="mt-6 inline-block font-body text-sm font-medium text-primary hover:underline">
        {t("portfolio.seeAll")}
      </Link>
    </Section>
  );
};

export default PortfolioSection;
