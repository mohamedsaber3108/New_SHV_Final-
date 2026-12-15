import SEO from "@/components/SEO";
import PageHero from "@/components/sections/PageHero";
import Section from "@/components/sections/Section";
import SectionHeader from "@/components/sections/SectionHeader";
import ModelCards from "@/components/gateway/ModelCards";
import LeadForm from "@/components/forms/LeadForm";
import { useT } from "@/i18n";

const MODELS = ["operator", "channel", "distributor"] as const;
const QUARTERLY = ["activation", "pipeline", "feedback"] as const;

// Copy from content/pages/vendors.md (EN) with the Arabic in i18n/ar.json.
const VendorsPage = () => {
  const t = useT();
  return (
    <div>
      <SEO page="vendors" path="/vendors" />
      <PageHero
        eyebrow={t("vendors.hero.eyebrow")}
        title={t("vendors.hero.title")}
        ctas={[{ label: t("vendors.hero.cta"), to: "#contact" }]}
      />

      <Section labelledBy="vendors-problem">
        <SectionHeader title={<span id="vendors-problem">{t("vendors.problem.title")}</span>} />
        <p className="mt-4 max-w-3xl font-body text-lg leading-relaxed text-text-secondary">{t("vendors.problem.body")}</p>
      </Section>

      <Section tone="surface" labelledBy="vendors-models">
        <SectionHeader title={<span id="vendors-models">{t("vendors.models.title")}</span>} />
        <div className="mt-8">
          <ModelCards
            models={MODELS.map((m) => ({
              title: t(`vendors.models.${m}.title`),
              does: t(`vendors.models.${m}.does`),
              commercials: t(`vendors.models.${m}.commercials`),
            }))}
            doesLabel={t("vendors.models.does")}
            commercialsLabel={t("vendors.models.commercials")}
          />
        </div>
      </Section>

      <Section labelledBy="vendors-quarterly">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHeader title={<span id="vendors-quarterly">{t("vendors.quarterly.title")}</span>} />
            <ul className="mt-6 space-y-3 font-body text-text-secondary">
              {QUARTERLY.map((q) => (
                <li key={q} className="flex gap-3">
                  <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  {t(`vendors.quarterly.items.${q}`)}
                </li>
              ))}
            </ul>
          </div>
          <div className="card-lift scroll-rise rounded-2xl border border-border bg-card p-6">
            <h2 className="font-display text-2xl font-semibold text-foreground">{t("vendors.cohortPartner.title")}</h2>
            <p className="mt-3 font-body leading-relaxed text-text-secondary">{t("vendors.cohortPartner.body")}</p>
          </div>
        </div>
      </Section>

      <Section tone="surface" id="contact" labelledBy="vendors-contact">
        <div className="max-w-2xl">
          <SectionHeader title={<span id="vendors-contact">{t("vendors.contact.title")}</span>} />
          <LeadForm type="vendor" className="relative mt-8" />
        </div>
      </Section>
    </div>
  );
};

export default VendorsPage;
