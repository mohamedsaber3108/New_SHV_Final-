import SectionHeader from "@/components/sections/SectionHeader";
import Section from "@/components/sections/Section";
import { StatsBarView } from "@/components/hero/StatsBar";
import { useStats } from "@/services/gateway";
import { useT } from "@/i18n";

const WHY = ["growth", "markets", "rules"] as const;

// Copy from content/pages/about.md (EN) with the Arabic in i18n/ar.json.
const AboutMission = () => {
  const t = useT();
  const { data } = useStats();
  return (
    <>
      <Section labelledBy="about-mission">
        <SectionHeader as="h1" eyebrow={t("about.hero.eyebrow")} title={<span id="about-mission">{t("about.hero.title")}</span>} />
      </Section>
      <StatsBarView stats={data ?? []} />
      <Section tone="surface" labelledBy="about-why">
        <SectionHeader title={<span id="about-why">{t("about.why.title")}</span>} />
        <ul className="mt-8 grid gap-6 md:grid-cols-3">
          {WHY.map((w) => (
            <li key={w} className="card-lift scroll-rise rounded-2xl border border-border bg-card p-6 font-body text-foreground">
              {t(`about.why.items.${w}`)}
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
};

export default AboutMission;
