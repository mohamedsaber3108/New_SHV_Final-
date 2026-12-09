import { useRef, useState } from "react";
import SEO from "@/components/SEO";
import PageHero from "@/components/sections/PageHero";
import Section from "@/components/sections/Section";
import SectionHeader from "@/components/sections/SectionHeader";
import LeadForm from "@/components/forms/LeadForm";

// English-first copy from content/pages/games.md. Arabic follows in a later pass.
const COMING = [
  { title: "Games Gateway", body: "Access to engine, cloud and platform programs and grants for studios in MENA & Africa." },
  { title: "SHV Studio", body: "Co-development services from Cairo for publishers in the Gulf and Europe." },
  { title: "Academy", body: "Train-to-hire for game talent." },
  { title: "Games Cohort", body: "For studios building original IP." },
];

const ctaClass =
  "rounded-lg px-6 py-3 font-body text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const GamesPage = () => {
  const [interest, setInterest] = useState<"gateway" | "studio_services">("gateway");
  const formRef = useRef<HTMLDivElement>(null);

  // Both buttons open the same interest form, with the matching option selected.
  const open = (value: "gateway" | "studio_services") => {
    setInterest(value);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div>
      <SEO
        title="SHV Games"
        description="SHV Games is coming in 2027: a gateway, studio and academy connecting MENA & Africa's game developers to the world's game platforms."
        path="/games"
      />
      <PageHero
        eyebrow="Coming 2027"
        title="The region's game developers, connected to the world's game platforms."
      />
      <div className="container relative z-10 mx-auto -mt-4 flex flex-wrap gap-4 px-6 pb-12">
        <button type="button" onClick={() => open("gateway")} className={`${ctaClass} bg-primary text-primary-foreground hover:opacity-90`}>
          Register interest as a studio
        </button>
        <button type="button" onClick={() => open("studio_services")} className={`${ctaClass} border border-primary/40 text-primary hover:bg-primary/10`}>
          Work with SHV Studio
        </button>
      </div>

      <Section labelledBy="games-coming">
        <SectionHeader title={<span id="games-coming">What's coming</span>} />
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {COMING.map((c) => (
            <li key={c.title} className="rounded-xl border border-border bg-card p-6">
              <h3 className="font-display text-lg font-semibold text-foreground">{c.title}</h3>
              <p className="mt-2 font-body text-sm leading-relaxed text-text-secondary">{c.body}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="surface" id="interest" labelledBy="games-interest-title">
        <div ref={formRef} className="max-w-2xl scroll-mt-24">
          <SectionHeader title={<span id="games-interest-title">Register your interest</span>} />
          <LeadForm key={interest} type="games" defaults={{ interest }} className="relative mt-8" />
        </div>
      </Section>
    </div>
  );
};

export default GamesPage;
