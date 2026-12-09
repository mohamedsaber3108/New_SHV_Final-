import SEO from "@/components/SEO";
import PageHero from "@/components/sections/PageHero";
import Section from "@/components/sections/Section";
import SectionHeader from "@/components/sections/SectionHeader";
import ModelCards, { type VendorModel } from "@/components/gateway/ModelCards";
import LeadForm from "@/components/forms/LeadForm";

// English-first copy from content/pages/vendors.md. Arabic follows in a later pass.
const MODELS: VendorModel[] = [
  {
    title: "Program Operator",
    does: "Run your startup program in the region: source, vet, onboard, implement, convert, and report quarterly.",
    commercials: "Operator fee and/or conversion commission.",
  },
  {
    title: "Channel (TSD / master agent)",
    does: "SHV holds one agreement and brings a network of advisors, implementers and country partners who sell and deliver your product.",
    commercials: "Recurring commission or distributor margin, with deal registration.",
  },
  {
    title: "Regional Distributor",
    does: "For products entering MENA: exclusive options with a ramped commitment, Arabic localization and launch.",
    commercials: "Margin plus a market-entry fee. Exclusivity is tied to targets.",
  },
];

const QUARTERLY = [
  "Activation and conversion by country and cohort",
  "Pipeline and deal registrations",
  "Customer feedback and localization needs",
];

const VendorsPage = () => (
  <div>
    <SEO
      title="For Vendors"
      description="Run your startup program, channel and implementation across MENA & Africa with one partner. Activation and conversion reported every quarter."
      path="/vendors"
    />
    <PageHero
      eyebrow="For vendors"
      title="One partner for MENA & Africa: your startup program, your channel, your implementation."
      ctas={[{ label: "Talk to partnerships", to: "#contact" }]}
    />

    <Section labelledBy="vendors-problem">
      <SectionHeader title={<span id="vendors-problem">The problem we solve</span>} />
      <p className="mt-4 max-w-3xl font-body text-lg leading-relaxed text-text-secondary">
        Credits get issued, but startups in the region rarely activate or convert. Reaching SMEs across 20+ countries
        needs local entities, Arabic and French support, local payments and a partner channel you don't have time to
        build.
      </p>
    </Section>

    <Section tone="surface" labelledBy="vendors-models">
      <SectionHeader title={<span id="vendors-models">Three ways to work with SHV</span>} />
      <div className="mt-8">
        <ModelCards models={MODELS} doesLabel="What SHV does" commercialsLabel="Commercials" />
      </div>
    </Section>

    <Section labelledBy="vendors-quarterly">
      <div className="grid gap-12 lg:grid-cols-2">
        <div>
          <SectionHeader title={<span id="vendors-quarterly">What you get every quarter</span>} />
          <ul className="mt-6 space-y-3 font-body text-text-secondary">
            {QUARTERLY.map((q) => (
              <li key={q} className="flex gap-3">
                <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                {q}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl border border-border bg-card p-6">
          <h2 className="font-display text-2xl font-semibold text-foreground">Cohort Partner</h2>
          <p className="mt-3 font-body leading-relaxed text-text-secondary">
            Sponsor a themed cohort and get direct access to 10–15 vetted startups building on your product.
          </p>
        </div>
      </div>
    </Section>

    <Section tone="surface" id="contact" labelledBy="vendors-contact">
      <div className="max-w-2xl">
        <SectionHeader title={<span id="vendors-contact">Talk to partnerships</span>} />
        <LeadForm type="vendor" className="relative mt-8" />
      </div>
    </Section>
  </div>
);

export default VendorsPage;
