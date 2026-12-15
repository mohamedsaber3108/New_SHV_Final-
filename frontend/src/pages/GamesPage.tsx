import { useRef, useState } from "react";
import SEO from "@/components/SEO";
import PageHero from "@/components/sections/PageHero";
import Section from "@/components/sections/Section";
import SectionHeader from "@/components/sections/SectionHeader";
import LeadForm from "@/components/forms/LeadForm";
import { useT } from "@/i18n";

const COMING = ["gateway", "studio", "academy", "cohort"] as const;

const ctaClass =
  "rounded-lg px-6 py-3 font-body text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

// Copy from content/pages/games.md (EN) with the Arabic in i18n/ar.json.
const GamesPage = () => {
  const t = useT();
  const [interest, setInterest] = useState<"gateway" | "studio_services">("gateway");
  const formRef = useRef<HTMLDivElement>(null);

  // Both buttons open the same interest form, with the matching option selected.
  const open = (value: "gateway" | "studio_services") => {
    setInterest(value);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div>
      <SEO page="games" path="/games" />
      <PageHero eyebrow={t("games.hero.eyebrow")} title={t("games.hero.title")} />
      <div className="container relative z-10 mx-auto -mt-4 flex flex-wrap gap-4 px-6 pb-12">
        <button type="button" onClick={() => open("gateway")} className={`${ctaClass} bg-primary text-primary-foreground hover:opacity-90`}>
          {t("games.cta.studio")}
        </button>
        <button type="button" onClick={() => open("studio_services")} className={`${ctaClass} border border-primary/40 text-primary hover:bg-primary/10`}>
          {t("games.cta.work")}
        </button>
      </div>

      <Section labelledBy="games-coming">
        <SectionHeader title={<span id="games-coming">{t("games.coming.title")}</span>} />
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {COMING.map((c) => (
            <li key={c} className="card-lift scroll-rise rounded-2xl border border-border bg-card p-6">
              <h3 className="font-display text-lg font-semibold text-foreground">{t(`games.coming.${c}.title`)}</h3>
              <p className="mt-2 font-body text-sm leading-relaxed text-text-secondary">{t(`games.coming.${c}.body`)}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="surface" id="interest" labelledBy="games-interest-title">
        <div ref={formRef} className="max-w-2xl scroll-mt-24">
          <SectionHeader title={<span id="games-interest-title">{t("games.interest.title")}</span>} />
          <LeadForm key={interest} type="games" defaults={{ interest }} className="relative mt-8" />
        </div>
      </Section>
    </div>
  );
};

export default GamesPage;
