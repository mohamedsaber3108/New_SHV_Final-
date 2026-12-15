import Section from "@/components/sections/Section";
import { CardsSkeleton, ErrorState } from "@/components/sections/DataStates";
import SectionHeader from "@/components/sections/SectionHeader";
import { useI18n } from "@/i18n";
import { localized, useTimeline } from "@/services/content";

/** Timeline entries published in the admin. Renders nothing until at least one is published. */
const AboutTimeline = () => {
  const { t, lang } = useI18n();
  const { data: entries = [], isLoading, isError, refetch } = useTimeline();
  if (isLoading) {
    return (
      <Section tone="surface">
        <CardsSkeleton count={2} className="grid gap-6 md:grid-cols-2" />
      </Section>
    );
  }
  if (isError) {
    return (
      <Section tone="surface" labelledBy="about-timeline">
        <SectionHeader title={<span id="about-timeline">{t("about.timeline")}</span>} />
        <div className="mt-8">
          <ErrorState message={t("about.error")} onRetry={() => void refetch()} />
        </div>
      </Section>
    );
  }
  if (entries.length === 0) return null;

  return (
    <Section tone="surface" labelledBy="about-timeline">
      <SectionHeader title={<span id="about-timeline">{t("about.timeline")}</span>} />
      <ol className="mt-8 space-y-6 border-s border-primary/30 ps-6">
        {entries.map((e) => (
          <li key={`${e.year}-${e.title}`} className="relative">
            <span aria-hidden="true" className="absolute -start-[1.85rem] top-1.5 h-3 w-3 rounded-full bg-primary" />
            <p className="font-mono text-xs text-primary">{e.year}</p>
            <h3 className="mt-1 font-display text-lg font-semibold text-foreground">{localized(lang, e.title, e.title_ar)}</h3>
            {(e.body || e.body_ar) && (
              <p className="mt-1 font-body text-sm leading-relaxed text-text-secondary">{localized(lang, e.body, e.body_ar)}</p>
            )}
          </li>
        ))}
      </ol>
    </Section>
  );
};

export default AboutTimeline;
