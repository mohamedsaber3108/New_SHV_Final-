import { Link } from "react-router-dom";
import { ArrowRight, BarChart3, Languages, Search, Zap } from "lucide-react";
import Reveal from "@/components/motion/Reveal";
import NetworkHub from "./NetworkHub";
import { useI18n } from "@/i18n";
import { useCohorts, type Cohort } from "@/services/gateway";
import { lazy, Suspense, useEffect, useState } from "react";

// The form library (~37 kB gzip) loads after first paint; the band is below the fold.
const WaitlistForm = lazy(() => import("@/components/forms/WaitlistForm"));
const formFallback = <div className="min-h-[13rem] animate-pulse rounded-lg bg-surface-high/40" aria-hidden="true" />;
import Section from "./Section";
import SectionHeader from "./SectionHeader";
import { CtaLink } from "./PageHero";

const Arrow = () => <ArrowRight size={16} aria-hidden="true" className="rtl:-scale-x-100" />;

const bandLink =
  "inline-flex min-h-[24px] items-center gap-2 py-1 font-body text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const VENDOR_ITEMS = [
  { key: "sourcing", Icon: Search },
  { key: "localization", Icon: Languages },
  { key: "activation", Icon: Zap },
  { key: "reporting", Icon: BarChart3 },
] as const;

/** "For vendors" band: what we run for a vendor, as four cards. Copy from content/pages/home.md. */
export const VendorBand = () => {
  const { t } = useI18n();
  return (
  <Section tone="surface" labelledBy="band-vendors">
    <div className="grid items-end gap-8 lg:grid-cols-[1.4fr_1fr]">
      <SectionHeader
        eyebrow={t("home.vendorBand.eyebrow")}
        title={<span id="band-vendors">{t("home.vendorBand.title")}</span>}
      />
      <div className="lg:justify-self-end">
        <CtaLink cta={{ label: t("home.vendorBand.cta"), to: "/vendors" }} />
      </div>
    </div>
    <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {VENDOR_ITEMS.map(({ key, Icon }, i) => (
        <Reveal as="li" key={key} delay={i * 0.08} className="card-lift group rounded-2xl border border-border bg-card p-5">
          <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary transition-transform duration-300 group-hover:scale-110" aria-hidden="true">
            <Icon size={18} />
          </span>
          <h3 className="font-display text-lg font-semibold text-foreground">{t(`home.vendorBand.items.${key}.title`)}</h3>
          <p className="mt-1.5 font-body text-sm leading-relaxed text-text-secondary">{t(`home.vendorBand.items.${key}.body`)}</p>
        </Reveal>
      ))}
    </ul>
  </Section>
  );
};

/** The cohort to feature: an open one first, otherwise the first upcoming one. */
export const nextCohort = (cohorts: Cohort[]): Cohort | undefined =>
  cohorts.find((c) => c.status === "open") ?? cohorts.find((c) => c.status === "upcoming");

export const CohortBand = () => {
  const { t, tOr } = useI18n();
  const { data: cohorts = [] } = useCohorts();
  const next = nextCohort(cohorts.filter((c) => c.pillar === "tech"));
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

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
        <Reveal className="rounded-2xl border border-border bg-card p-6 shadow-[0_0_0_1px_hsl(var(--primary)/0.04),0_20px_60px_-30px_hsl(var(--primary)/0.35)]">
          {next?.applications_open ? (
            <CtaLink cta={{ label: t("cohorts.apply"), to: `/apply?type=startup&cohort=${encodeURIComponent(next.id)}` }} />
          ) : (
            <>
              <h3 className="mb-5 font-display text-xl font-semibold text-foreground">{t("home.cohorts.waitlistTitle")}</h3>
              {/* Placeholder until mounted (the pre-rendered HTML has it too). The Suspense boundary is only
                  created after mount: a boundary in the pre-rendered HTML that updates before it hydrates
                  makes React throw error #421. */}
              {mounted ? (
                <Suspense fallback={formFallback}>
                  <WaitlistForm cohort={next?.id} />
                </Suspense>
              ) : (
                formFallback
              )}
            </>
          )}
        </Reveal>
      </div>
    </Section>
  );
};

/** "Network" band: who meets through SHV, drawn as a hub. Copy from content/pages/home.md. */
export const NetworkBand = () => {
  const { t } = useI18n();
  return (
  <Section tone="surface" labelledBy="band-network">
    <div className="grid items-center gap-10 lg:grid-cols-2">
      <div>
        <SectionHeader
          eyebrow={t("home.networkBand.eyebrow")}
          title={<span id="band-network">{t("home.networkBand.title")}</span>}
        />
        <div className="mt-8">
          <CtaLink cta={{ label: t("home.networkBand.cta"), to: "/network", variant: "outline" }} />
        </div>
      </div>
      <Reveal y={0}>
        <NetworkHub
          labels={{
            vendors: t("home.networkBand.nodes.vendors"),
            partners: t("home.networkBand.nodes.partners"),
            distributors: t("home.networkBand.nodes.distributors"),
            startups: t("home.networkBand.nodes.startups"),
          }}
        />
      </Reveal>
    </div>
  </Section>
  );
};
