import SEO from "@/components/SEO";
import PageHero from "@/components/sections/PageHero";
import Section from "@/components/sections/Section";
import SectionHeader from "@/components/sections/SectionHeader";
import ProgramGrid from "@/components/gateway/ProgramGrid";
import ProgramCategories from "@/components/gateway/ProgramCategories";
import TrackTable from "@/components/gateway/TrackTable";
import { CtaLink } from "@/components/sections/PageHero";
import { Link } from "react-router-dom";
import { useI18n } from "@/i18n";
import { tracks, usePrograms } from "@/services/gateway";

const GET_ITEMS = ["programs", "implementation", "support", "community"] as const;
const GUARANTEES = ["data", "price", "lockin", "sla"] as const;

const GatewayPage = () => {
  const { t } = useI18n();
  const { data: programs = [], isLoading } = usePrograms("tech");

  return (
    <div>
      <SEO title={t("gateway.seo.title")} description={t("gateway.seo.description")} path="/gateway" />
      <PageHero
        eyebrow={t("gateway.hero.eyebrow")}
        title={t("gateway.hero.title")}
        subtitle={t("gateway.hero.sub")}
        ctas={[{ label: t("gateway.cta"), to: "/apply?type=startup" }]}
      />

      <Section labelledBy="gateway-get">
        <SectionHeader title={<span id="gateway-get">{t("gateway.get.title")}</span>} />
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {GET_ITEMS.map((k) => (
            <li key={k} className="rounded-xl border border-border bg-card p-6">
              <h3 className="font-display text-lg font-semibold text-foreground">{t(`gateway.get.${k}.title`)}</h3>
              <p className="mt-2 font-body text-sm leading-relaxed text-text-secondary">{t(`gateway.get.${k}.body`)}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="surface" labelledBy="gateway-programs">
        <SectionHeader
          title={<span id="gateway-programs">{t("gateway.programs.title")}</span>}
          subtitle={t("gateway.programs.intro")}
        />
        <div className="mt-8" aria-busy={isLoading}>
          {!isLoading && <ProgramGrid programs={programs} empty={<ProgramCategories />} />}
        </div>
      </Section>

      <Section labelledBy="gateway-tracks">
        <SectionHeader title={<span id="gateway-tracks">{t("gateway.tracks.title")}</span>} />
        <div className="mt-8">
          <TrackTable tracks={tracks} />
        </div>
      </Section>

      <Section tone="surface" labelledBy="gateway-eligibility">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHeader title={<span id="gateway-eligibility">{t("gateway.eligibility.title")}</span>} />
            <p className="mt-4 max-w-xl font-body leading-relaxed text-text-secondary">{t("gateway.eligibility.body")}</p>
          </div>
          <div>
            <h2 className="font-display text-3xl font-bold text-foreground md:text-4xl">{t("gateway.guarantees.title")}</h2>
            <ul className="mt-4 space-y-3 font-body text-text-secondary">
              {GUARANTEES.map((k) => (
                <li key={k} className="flex gap-3">
                  <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  {t(`gateway.guarantees.items.${k}`)}
                </li>
              ))}
            </ul>
            <Link
              to="/terms"
              className="mt-4 inline-block font-body text-xs text-text-secondary underline underline-offset-4 hover:text-foreground"
            >
              {t("common.termsApply")}
            </Link>
          </div>
        </div>
      </Section>

      <Section>
        <CtaLink cta={{ label: t("gateway.cta"), to: "/apply?type=startup" }} />
      </Section>
    </div>
  );
};

export default GatewayPage;
