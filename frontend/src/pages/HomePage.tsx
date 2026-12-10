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

// English-first copy from content/pages/home.md. Arabic follows in a later pass.
const STEPS = [
  { title: "Apply once.", body: "One application unlocks the programs your startup qualifies for." },
  { title: "Get implemented.", body: "Our solutions team deploys the tools with you: AI agents, trained models, cloud setup." },
  { title: "Grow with us.", body: "Join a cohort, our partner network, and the SHV portfolio." },
];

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
      <HowItWorks title="How it works" steps={STEPS} />
      <VendorBand />
      <CohortBand />
      <NetworkBand />
      {site.show_games && <GamesTeaser
        badge="Coming 2027"
        title="SHV Games"
        body="Games are next. A gateway, studio and academy for the region's game developers."
        cta="Register interest"
      />}
      <PortfolioSection />
    </div>
  );
};

export default HomePage;
