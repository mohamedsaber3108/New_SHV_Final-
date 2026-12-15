import { Link } from "react-router-dom";
import SEO from "@/components/SEO";
import PageHero from "@/components/sections/PageHero";
import Section from "@/components/sections/Section";
import { useI18n } from "@/i18n";

const link =
  "btn-press inline-flex min-h-[44px] items-center rounded-lg border border-primary/40 px-5 py-2.5 font-body text-sm font-medium text-primary transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/**
 * Placeholder for /terms and /privacy until the legal text is approved. It states no terms.
 * When the approved text exists, render it here with a table of contents built from its sections.
 */
const LegalPage = ({ kind }: { kind: "terms" | "privacy" }) => {
  const { t } = useI18n();
  const other = kind === "terms" ? "privacy" : "terms";
  return (
    <div>
      {/* Kept out of search results until the real legal text replaces the placeholder. */}
      <SEO title={t(`legal.${kind}.title`)} description={t("legal.body")} path={`/${kind}`} noindex />
      <PageHero title={t(`legal.${kind}.title`)} subtitle={t("legal.body")} />
      <Section>
        <nav aria-label={t(`legal.${kind}.title`)} className="flex flex-wrap gap-4">
          <Link to={`/${other}`} className={link}>
            {t(`legal.${other}.title`)}
          </Link>
          <Link to="/" className={link}>
            {t("notFound.home")}
          </Link>
        </nav>
      </Section>
    </div>
  );
};

export default LegalPage;
