import SEO from "@/components/SEO";
import PageHero from "@/components/sections/PageHero";
import Section from "@/components/sections/Section";
import SectionHeader from "@/components/sections/SectionHeader";
import TSDFlow from "@/components/network/TSDFlow";
import PartnerTypeTable from "@/components/network/PartnerTypeTable";
import LeadForm from "@/components/forms/LeadForm";
import { useT } from "@/i18n";

const STEPS = ["s1", "s2", "s3"] as const;
const TYPES = ["advisor", "implementation", "country", "ecosystem"] as const;
const GET = ["contract", "training", "deals", "leads", "marketing", "backoffice"] as const;
const EXPECT = ["registration", "certified", "quality", "targets"] as const;

const List = ({ items }: { items: string[] }) => (
  <ul className="mt-6 space-y-3 font-body text-text-secondary">
    {items.map((i) => (
      <li key={i} className="flex gap-3">
        <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
        {i}
      </li>
    ))}
  </ul>
);

// Copy from content/pages/network.md (EN) with the Arabic in i18n/ar.json.
const NetworkPage = () => {
  const t = useT();
  return (
    <div>
      <SEO page="network" path="/network" />
      <PageHero
        eyebrow={t("network.hero.eyebrow")}
        title={t("network.hero.title")}
        subtitle={t("network.hero.sub")}
        ctas={[{ label: t("network.hero.cta"), to: "#apply" }]}
      />

      <Section labelledBy="network-how">
        <SectionHeader title={<span id="network-how">{t("network.how.title")}</span>} />
        <div className="mt-8">
          <TSDFlow steps={STEPS.map((s) => ({ title: t(`network.how.${s}.title`), body: t(`network.how.${s}.body`) }))} />
        </div>
      </Section>

      <Section tone="surface" labelledBy="network-types">
        <SectionHeader title={<span id="network-types">{t("network.types.title")}</span>} />
        <div className="mt-8">
          <PartnerTypeTable
            types={TYPES.map((k) => ({
              type: t(`network.types.${k}.type`),
              does: t(`network.types.${k}.does`),
              earns: t(`network.types.${k}.earns`),
            }))}
            labels={{ type: t("network.types.type"), does: t("network.types.does"), earns: t("network.types.earns") }}
          />
        </div>
      </Section>

      <Section labelledBy="network-get">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHeader title={<span id="network-get">{t("network.get.title")}</span>} />
            <List items={GET.map((k) => t(`network.get.items.${k}`))} />
          </div>
          <div>
            <h2 className="font-display text-3xl font-bold text-foreground md:text-4xl">{t("network.expect.title")}</h2>
            <List items={EXPECT.map((k) => t(`network.expect.items.${k}`))} />
          </div>
        </div>
      </Section>

      <Section tone="surface" id="apply" labelledBy="network-apply">
        <div className="max-w-2xl">
          <SectionHeader title={<span id="network-apply">{t("network.apply.title")}</span>} />
          <LeadForm type="partner" className="relative mt-8" />
        </div>
      </Section>
    </div>
  );
};

export default NetworkPage;
