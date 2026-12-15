import { Fragment } from "react";
import { ArrowRight } from "lucide-react";
import Section from "@/components/sections/Section";
import SectionHeader from "@/components/sections/SectionHeader";
import { useEcosystem } from "@/services/gateway";
import { useT } from "@/i18n";

const STEPS = ["gateway", "implementation", "cohorts", "portfolio"] as const;

// Copy from content/pages/about.md (EN) with the Arabic in i18n/ar.json.
const AboutModel = () => {
  const t = useT();
  const { data: ecosystem = [] } = useEcosystem();
  // Only entries marked "active" in the admin come back from the API (or the static fallback).
  const named = ecosystem.filter((e) => e.name);

  return (
    <Section labelledBy="about-model">
      <SectionHeader title={<span id="about-model">{t("about.model.title")}</span>} subtitle={t("about.model.sub")} />
      <ol className="mt-10 grid items-stretch gap-4 md:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr]">
        {STEPS.map((s, i) => (
          <Fragment key={s}>
            <li className="card-lift scroll-rise rounded-2xl border border-border bg-card p-6">
              <span className="font-mono text-xs text-primary">0{i + 1}</span>
              <h3 className="mt-2 font-display text-lg font-semibold text-foreground">{t(`about.model.${s}.title`)}</h3>
              <p className="mt-2 font-body text-sm leading-relaxed text-text-secondary">{t(`about.model.${s}.body`)}</p>
            </li>
            {i < STEPS.length - 1 && (
              <li aria-hidden="true" className="hidden items-center justify-center md:flex">
                <ArrowRight size={18} className="text-primary/60 rtl:-scale-x-100" />
              </li>
            )}
          </Fragment>
        ))}
      </ol>

      {named.length > 0 && (
        <div className="mt-12">
          <h3 className="font-mono text-[11px] uppercase tracking-widest text-text-secondary">{t("about.model.ecosystem")}</h3>
          <ul className="mt-4 flex flex-wrap items-center gap-6">
            {named.map((e) => (
              <li key={e.name}>
                {e.logo ? (
                  <img src={e.logo} alt={e.name} className="h-8 w-auto" loading="lazy" />
                ) : (
                  <span className="font-display text-lg font-semibold text-foreground">{e.name}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </Section>
  );
};

export default AboutModel;
