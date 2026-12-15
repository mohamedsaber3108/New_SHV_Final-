import SEO from "@/components/SEO";
import PageHero from "@/components/sections/PageHero";
import Section from "@/components/sections/Section";
import SectionHeader from "@/components/sections/SectionHeader";
import { CtaLink } from "@/components/sections/PageHero";
import { Bot, Cloud, Headphones, Languages, SlidersHorizontal, type LucideIcon } from "lucide-react";
import { useT } from "@/i18n";

// Copy from content/pages/solutions.md (EN) with the Arabic in i18n/ar.json.
const SERVICES: { icon: LucideIcon; key: string }[] = [
  { icon: Bot, key: "agents" },
  { icon: SlidersHorizontal, key: "finetune" },
  { icon: Cloud, key: "cloud" },
  { icon: Headphones, key: "crm" },
  { icon: Languages, key: "arabic" },
];
const PRICING = ["startup", "fixed", "monthly"] as const;

const SolutionsPage = () => {
  const t = useT();
  return (
    <div>
      <SEO page="solutions" path="/solutions" />
      <PageHero eyebrow={t("solutions.hero.eyebrow")} title={t("solutions.hero.title")} />

      <Section labelledBy="solutions-services">
        <SectionHeader title={<span id="solutions-services">{t("solutions.services.title")}</span>} />
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map(({ icon: Icon, key }) => (
            <li key={key} className="flex items-start gap-4 card-lift scroll-rise rounded-2xl border border-border bg-card p-6">
              <Icon size={22} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
              <span className="font-body text-foreground">{t(`solutions.services.items.${key}`)}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="surface" labelledBy="solutions-pricing">
        <SectionHeader title={<span id="solutions-pricing">{t("solutions.pricing.title")}</span>} />
        <ul className="mt-6 space-y-3 font-body text-text-secondary">
          {PRICING.map((p) => (
            <li key={p} className="flex gap-3">
              <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              {t(`solutions.pricing.items.${p}`)}
            </li>
          ))}
        </ul>
        <div className="mt-8">
          <CtaLink cta={{ label: t("solutions.cta"), to: "/apply?type=startup&track=paid" }} />
        </div>
      </Section>
    </div>
  );
};

export default SolutionsPage;
