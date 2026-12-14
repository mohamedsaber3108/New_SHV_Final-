import { Link } from "react-router-dom";
import { useI18n } from "@/i18n";

/** Shown where the portfolio would be while no company has been confirmed (verified: true). */
const PortfolioEmpty = ({ variant }: { variant: "page" | "band" }) => {
  const { t } = useI18n();
  const Heading = variant === "page" ? "h1" : "h2";
  return (
    <section className={`relative z-10 ${variant === "page" ? "pb-24 pt-20" : "py-16 md:py-20"}`} aria-labelledby={`portfolio-empty-${variant}`}>
      <div className="container mx-auto px-6">
        <div className={variant === "band" ? "relative overflow-hidden rounded-3xl border border-primary/20 bg-card p-8 md:p-14" : ""}>
        {variant === "band" && (
          <div aria-hidden="true" className="hero-aurora pointer-events-none absolute -inset-1/4 opacity-80" />
        )}
        <div className="relative max-w-2xl">
          <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.3em] text-primary/80">{t("nav.portfolio")}</p>
          <Heading id={`portfolio-empty-${variant}`} className="font-display text-3xl font-bold text-foreground md:text-5xl">
            {t("portfolio.empty.title")}
          </Heading>
          <p className="mt-4 font-body text-lg leading-relaxed text-text-secondary">{t("portfolio.empty.body")}</p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              to="/apply?type=startup"
              className="btn-press rounded-lg bg-primary px-6 py-3 font-body text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              {t("nav.apply")}
            </Link>
            <Link
              to="/cohorts"
              className="btn-press rounded-lg border border-primary/40 px-6 py-3 font-body text-sm font-medium text-primary transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {t("nav.cohorts")}
            </Link>
          </div>
        </div>
        </div>
      </div>
    </section>
  );
};

export default PortfolioEmpty;
