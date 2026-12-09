import SEO from "@/components/SEO";
import PageHero from "@/components/sections/PageHero";
import { useI18n } from "@/i18n";

/** /invest — kept as a route. Hidden from the menu unless "Show Invest" is on in Site settings. */
const InvestPage = () => {
  const { t } = useI18n();
  return (
    <div>
      <SEO page="invest" path="/invest" />
      <PageHero
        eyebrow={t("nav.invest")}
        title={t("invest.title")}
        subtitle={t("invest.body")}
        ctas={[{ label: t("invest.cta"), to: "/apply?type=partner" }]}
      />
    </div>
  );
};

export default InvestPage;
