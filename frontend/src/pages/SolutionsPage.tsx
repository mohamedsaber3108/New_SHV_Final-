import SEO from "@/components/SEO";
import PageHero from "@/components/sections/PageHero";
import Section from "@/components/sections/Section";
import SectionHeader from "@/components/sections/SectionHeader";
import { CtaLink } from "@/components/sections/PageHero";
import { Bot, Cloud, Headphones, Languages, SlidersHorizontal, type LucideIcon } from "lucide-react";

// English-first copy from content/pages/solutions.md. Arabic follows in a later pass.
const SERVICES: { icon: LucideIcon; label: string }[] = [
  { icon: Bot, label: "AI agents for support, sales and operations" },
  { icon: SlidersHorizontal, label: "Model fine-tuning and evaluation on your data" },
  { icon: Cloud, label: "Cloud setup and cost optimization" },
  { icon: Headphones, label: "CRM and helpdesk implementation" },
  { icon: Languages, label: "Arabic localization of AI products" },
];

const PRICING = ["Startup pricing for Gateway members", "Fixed-scope packages", "Monthly support plans"];

const SolutionsPage = () => (
  <div>
    <SEO
      title="Solutions"
      description="SHV Solutions turns program credits into working systems: AI agents, fine-tuned models, cloud setup and CRM implementation."
      path="/solutions"
    />
    <PageHero eyebrow="SHV Solutions" title="From credits to working systems." />

    <Section labelledBy="solutions-services">
      <SectionHeader title={<span id="solutions-services">Services</span>} />
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SERVICES.map(({ icon: Icon, label }) => (
          <li key={label} className="flex items-start gap-4 rounded-xl border border-border bg-card p-6">
            <Icon size={22} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
            <span className="font-body text-foreground">{label}</span>
          </li>
        ))}
      </ul>
    </Section>

    <Section tone="surface" labelledBy="solutions-pricing">
      <SectionHeader title={<span id="solutions-pricing">How we price</span>} />
      <ul className="mt-6 space-y-3 font-body text-text-secondary">
        {PRICING.map((p) => (
          <li key={p} className="flex gap-3">
            <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
            {p}
          </li>
        ))}
      </ul>
      <div className="mt-8">
        <CtaLink cta={{ label: "Apply for implementation", to: "/apply?type=startup&track=paid" }} />
      </div>
    </Section>
  </div>
);

export default SolutionsPage;
