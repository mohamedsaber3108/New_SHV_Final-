import SEO from "@/components/SEO";
import PageHero from "@/components/sections/PageHero";
import Section from "@/components/sections/Section";
import SectionHeader from "@/components/sections/SectionHeader";
import TSDFlow from "@/components/network/TSDFlow";
import PartnerTypeTable, { type PartnerType } from "@/components/network/PartnerTypeTable";
import LeadForm from "@/components/forms/LeadForm";

// English-first copy from content/pages/network.md. Arabic follows in a later pass.
const STEPS = [
  { title: "SHV signs and manages the vendor agreements", body: "One contract on your side covers the technology SHV carries." },
  { title: "You bring and serve the customer", body: "As a technology advisor, implementer or country partner, you own the customer relationship." },
  { title: "You earn, paid through SHV", body: "The vendor bills the customer (or SHV does, by product). You earn recurring commission or service margin." },
];

const TYPES: PartnerType[] = [
  { type: "Technology Advisor", does: "Recommend and sell products from the SHV portfolio.", earns: "Recurring commission share." },
  { type: "Implementation Partner", does: "Deliver implementation projects.", earns: "Project fees from SHV clients." },
  { type: "Country Partner", does: "A locally registered entity that resells and supports in your country.", earns: "Resale margin and territory protection." },
  { type: "Ecosystem Partner", does: "Accelerators, VCs and universities that bring startups and co-host cohorts.", earns: "Program access for your portfolio, and co-branding." },
];

const GET = [
  "One contract for many vendors",
  "Training and certification",
  "Deal registration",
  "Leads from cohorts and the Gateway",
  "Co-marketing",
  "Back-office (contracts, commissions) handled by SHV",
];
const EXPECT = [
  "Local registration where required",
  "Certified staff for implementation",
  "Quality and brand standards",
  "Agreed targets",
];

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

const NetworkPage = () => (
  <div>
    <SEO
      title="Partner Network"
      description="One agreement with SHV, access to every technology we carry. Sell, implement and support global AI & SaaS in your market."
      path="/network"
    />
    <PageHero
      eyebrow="SHV Partner Network"
      title="One agreement with SHV. Access to every technology we carry."
      subtitle="Sell, implement and support global AI & SaaS in your market, under SHV's vendor agreements."
      ctas={[{ label: "Apply to join the network", to: "#apply" }]}
    />

    <Section labelledBy="network-how">
      <SectionHeader title={<span id="network-how">How it works</span>} />
      <div className="mt-8">
        <TSDFlow steps={STEPS} />
      </div>
    </Section>

    <Section tone="surface" labelledBy="network-types">
      <SectionHeader title={<span id="network-types">Partner types</span>} />
      <div className="mt-8">
        <PartnerTypeTable types={TYPES} labels={{ type: "Type", does: "You do", earns: "You earn" }} />
      </div>
    </Section>

    <Section labelledBy="network-get">
      <div className="grid gap-12 lg:grid-cols-2">
        <div>
          <SectionHeader title={<span id="network-get">What partners get</span>} />
          <List items={GET} />
        </div>
        <div>
          <h2 className="font-display text-3xl font-bold text-foreground md:text-4xl">What we expect</h2>
          <List items={EXPECT} />
        </div>
      </div>
    </Section>

    <Section tone="surface" id="apply" labelledBy="network-apply">
      <div className="max-w-2xl">
        <SectionHeader title={<span id="network-apply">Apply to join the network</span>} />
        <LeadForm type="partner" className="relative mt-8" />
      </div>
    </Section>
  </div>
);

export default NetworkPage;
