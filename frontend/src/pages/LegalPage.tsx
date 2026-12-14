import SEO from "@/components/SEO";
import PageHero from "@/components/sections/PageHero";
import { useI18n } from "@/i18n";

/** Placeholder for /terms and /privacy until the legal text is approved. It states no terms. */
const LegalPage = ({ kind }: { kind: "terms" | "privacy" }) => {
  const { t } = useI18n();
  return (
    <div>
      <SEO title={t(`legal.${kind}.title`)} description={t("legal.body")} path={`/${kind}`} />
      <PageHero title={t(`legal.${kind}.title`)} subtitle={t("legal.body")} />
    </div>
  );
};

export default LegalPage;
