import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useI18n } from "@/i18n";
import { useCohorts, type Cohort } from "@/services/gateway";
import WaitlistForm from "@/components/forms/WaitlistForm";
import Section from "./Section";
import SectionHeader from "./SectionHeader";
import { CtaLink } from "./PageHero";

const Arrow = () => <ArrowRight size={16} aria-hidden="true" className="rtl:-scale-x-100" />;

const bandLink =
  "inline-flex items-center gap-2 font-body text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** "For vendors" band. English-first copy from content/pages/home.md. */
export const VendorBand = () => (
  <Section tone="surface" labelledBy="band-vendors">
    <div className="grid items-center gap-8 lg:grid-cols-[1.4fr_1fr]">
      <div>
        <SectionHeader
          eyebrow="For vendors"
          title={<span id="band-vendors">Run your startup program in MENA & Africa, without building a team here.</span>}
        />
        <p className="mt-4 font-body text-text-secondary">Sourcing · Localization · Activation · Conversion reporting</p>
      </div>
      <div className="lg:justify-self-end">
        <CtaLink cta={{ label: "Become a vendor partner", to: "/vendors" }} />
      </div>
    </div>
  </Section>
);

/** The cohort to feature: an open one first, otherwise the first upcoming one. */
export const nextCohort = (cohorts: Cohort[]): Cohort | undefined =>
  cohorts.find((c) => c.status === "open") ?? cohorts.find((c) => c.status === "upcoming");

export const CohortBand = () => {
  const { t, tOr } = useI18n();
  const { data: cohorts = [] } = useCohorts();
  const next = nextCohort(cohorts.filter((c) => c.pillar === "tech"));

  return (
    <Section labelledBy="band-cohorts">
      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <SectionHeader
            eyebrow={t("home.cohorts.title")}
            title={<span id="band-cohorts">{t("home.cohorts.body")}</span>}
          />
          {next && (
            <p className="mt-6 font-display text-xl text-foreground">
              {next.name} — {tOr(`cohorts.names.${next.id}.theme`, next.theme)}
              {" — "}
              <span className="text-primary">
                {next.applications_open ? t("cohorts.applicationsOpen") : t("home.cohorts.soon")}
              </span>
            </p>
          )}
          <Link to="/cohorts" className={`${bandLink} mt-6`}>
            {t("home.cohorts.see")} <Arrow />
          </Link>
        </div>
        <div className="rounded-xl border border-border bg-card p-6">
          {next?.applications_open ? (
            <CtaLink cta={{ label: t("cohorts.apply"), to: `/apply?type=startup&cohort=${encodeURIComponent(next.id)}` }} />
          ) : (
            <>
              <h3 className="mb-5 font-display text-xl font-semibold text-foreground">{t("home.cohorts.waitlistTitle")}</h3>
              <WaitlistForm cohort={next?.id} />
            </>
          )}
        </div>
      </div>
    </Section>
  );
};

/** "Network" band. English-first copy from content/pages/home.md. */
export const NetworkBand = () => (
  <Section tone="surface" labelledBy="band-network">
    <div className="grid items-center gap-8 lg:grid-cols-[1.4fr_1fr]">
      <SectionHeader
        eyebrow="Network"
        title={<span id="band-network">Implementation partners and sub-distributors in every market we serve.</span>}
      />
      <div className="lg:justify-self-end">
        <CtaLink cta={{ label: "Join the network", to: "/network", variant: "outline" }} />
      </div>
    </div>
  </Section>
);
