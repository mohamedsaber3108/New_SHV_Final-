import SEO from "@/components/SEO";
import PageHero from "@/components/sections/PageHero";
import Section from "@/components/sections/Section";
import SectionHeader from "@/components/sections/SectionHeader";
import FaqSection from "@/components/sections/FaqSection";
import CohortList from "@/components/gateway/CohortList";
import WaitlistForm from "@/components/forms/WaitlistForm";
import { useI18n } from "@/i18n";
import { useCohorts } from "@/services/gateway";

const FORMAT = ["length", "theme", "demo"] as const;
const SELECTION = ["team", "market", "traction", "fit", "ready"] as const;
const FAQ = ["accelerator", "reseller", "equity", "remote", "countries", "which", "ends"] as const;

const CohortsPage = () => {
  const { t } = useI18n();
  // The SHV Games cohort is not public yet; this page lists the Tech pillar.
  const { data: cohorts = [], isLoading } = useCohorts();
  const tech = cohorts.filter((c) => c.pillar === "tech");
  const anyOpen = tech.some((c) => c.applications_open);

  return (
    <div>
      <SEO title={t("cohorts.seo.title")} description={t("cohorts.seo.description")} path="/cohorts" />
      <PageHero eyebrow={t("cohorts.hero.eyebrow")} title={t("cohorts.hero.title")} />

      <Section labelledBy="cohorts-format">
        <SectionHeader title={<span id="cohorts-format">{t("cohorts.format.title")}</span>} />
        <ul className="mt-6 max-w-3xl space-y-3 font-body leading-relaxed text-text-secondary">
          {FORMAT.map((k) => (
            <li key={k} className="flex gap-3">
              <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              {t(`cohorts.format.items.${k}`)}
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="surface" labelledBy="cohorts-list">
        <SectionHeader title={<span id="cohorts-list">{t("cohorts.list.title")}</span>} />
        <div className="mt-8" aria-busy={isLoading}>
          {!isLoading && (tech.length > 0 ? <CohortList cohorts={tech} /> : <p className="font-body text-text-secondary">{t("cohorts.list.empty")}</p>)}
        </div>
        {!anyOpen && (
          <div className="mt-12 max-w-xl rounded-xl border border-border bg-card p-6">
            <h3 className="font-display text-xl font-semibold text-foreground">{t("cohorts.waitlist.title")}</h3>
            <p className="mb-5 mt-2 font-body text-sm text-text-secondary">{t("cohorts.waitlist.body")}</p>
            <WaitlistForm cohort={tech[0]?.id} />
          </div>
        )}
      </Section>

      <Section labelledBy="cohorts-selection">
        <SectionHeader title={<span id="cohorts-selection">{t("cohorts.selection.title")}</span>} />
        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {SELECTION.map((k, i) => (
            <li key={k} className="rounded-xl border border-border bg-card p-5">
              <span className="font-mono text-xs text-primary">0{i + 1}</span>
              <p className="mt-2 font-display text-lg font-semibold text-foreground">{t(`cohorts.selection.items.${k}`)}</p>
            </li>
          ))}
        </ol>
      </Section>

      <FaqSection
        title={t("cohorts.faq.title")}
        items={FAQ.map((k) => ({ q: t(`cohorts.faq.items.${k}.q`), a: t(`cohorts.faq.items.${k}.a`) }))}
      />
    </div>
  );
};

export default CohortsPage;
