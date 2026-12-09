import SectionHeader from "@/components/sections/SectionHeader";
import Section from "@/components/sections/Section";
import { StatsBarView } from "@/components/hero/StatsBar";
import { useStats } from "@/services/gateway";

// English-first copy from content/pages/about.md. Arabic follows in a later pass.
const WHY = [
  "Fast-growing startup ecosystems",
  "Arabic and French markets underserved by global vendors",
  "Local registration rules require local partners",
];

const AboutMission = () => {
  const { data } = useStats();
  return (
    <>
      <Section labelledBy="about-mission">
        <SectionHeader
          as="h1"
          eyebrow="About SHV"
          title={<span id="about-mission">Close the gap between global technology and the region's builders.</span>}
        />
      </Section>
      <StatsBarView stats={data ?? []} />
      <Section tone="surface" labelledBy="about-why">
        <SectionHeader title={<span id="about-why">Why MENA & Africa</span>} />
        <ul className="mt-8 grid gap-6 md:grid-cols-3">
          {WHY.map((w) => (
            <li key={w} className="rounded-xl border border-border bg-card p-6 font-body text-foreground">
              {w}
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
};

export default AboutMission;
