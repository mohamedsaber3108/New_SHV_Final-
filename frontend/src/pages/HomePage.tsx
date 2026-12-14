import SEO from "@/components/SEO";
import HeroContent from "@/components/hero/HeroContent";
import FloatingCards from "@/components/hero/FloatingCards";
import ScrollIndicator from "@/components/hero/ScrollIndicator";
import StatsBar from "@/components/hero/StatsBar";
import HowItWorks from "@/components/gateway/HowItWorks";
import GamesTeaser from "@/components/games/GamesTeaser";
import PortfolioSection from "@/components/sections/PortfolioSection";
import { CohortBand, NetworkBand, VendorBand } from "@/components/sections/HomeBands";
import { lazy, Suspense, useEffect, useState } from "react";
import { useT } from "@/i18n";
import { DEFAULT_SETTINGS, useSiteSettings } from "@/services/content";

const STEPS = ["apply", "implement", "grow"] as const;

// three.js is ~600 kB. Load it only where the globe is visible (768px and up), after first paint.
const HeroGlobe = lazy(() => import("@/components/hero/HeroGlobe"));
const useIsMdUp = () => {
  const [md, setMd] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    setMd(mq.matches);
    const on = (e: MediaQueryListEvent) => setMd(e.matches);
    mq.addEventListener?.("change", on);
    return () => mq.removeEventListener?.("change", on);
  }, []);
  return md;
};

const HomePage = () => {
  const t = useT();
  const showGlobe = useIsMdUp();
  const { data: site = DEFAULT_SETTINGS } = useSiteSettings();
  return (
    <div>
      <SEO page="home" path="/" />
      <section className="relative min-h-[calc(100vh-4rem)] flex items-center overflow-hidden py-12">
        <div className="hero-aurora pointer-events-none absolute -inset-[10%]" aria-hidden="true" />
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            <HeroContent />
            <div className="relative w-full h-[420px] md:h-[520px] lg:h-[600px] hidden md:block" aria-hidden="true">
              {showGlobe && (
                <Suspense fallback={null}>
                  <HeroGlobe />
                </Suspense>
              )}
              <FloatingCards />
            </div>
          </div>
        </div>
        <ScrollIndicator />
      </section>

      <StatsBar />
      <HowItWorks
        title={t("home.how.title")}
        steps={STEPS.map((k) => ({ title: t(`home.how.${k}.title`), body: t(`home.how.${k}.body`) }))}
      />
      <VendorBand />
      <CohortBand />
      <NetworkBand />
      {site.show_games && <GamesTeaser
        badge={t("home.gamesBand.badge")}
        title={t("home.gamesBand.title")}
        body={t("home.gamesBand.body")}
        cta={t("home.gamesBand.cta")}
      />}
      <PortfolioSection />
    </div>
  );
};

export default HomePage;
