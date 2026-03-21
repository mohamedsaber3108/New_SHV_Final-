import SEO from "@/components/SEO";
import HeroContent from "@/components/hero/HeroContent";
import HeroGlobe from "@/components/hero/HeroGlobe";
import FloatingCards from "@/components/hero/FloatingCards";
import ScrollIndicator from "@/components/hero/ScrollIndicator";
import StatsBar from "@/components/hero/StatsBar";
import WhatWeDoSection from "@/components/sections/WhatWeDoSection";
import EcosystemSection from "@/components/sections/EcosystemSection";
import PortfolioSection from "@/components/sections/PortfolioSection";
import ProgramsSection from "@/components/sections/ProgramsSection";

const HomePage = () => (
  <div>
    <SEO />
    <section className="relative min-h-screen flex items-center overflow-hidden">
      <div className="container mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-8 items-center">
          <HeroContent />
          <div className="relative w-full h-[420px] md:h-[520px] lg:h-[600px] hidden md:block">
            <HeroGlobe />
            <FloatingCards />
          </div>
        </div>
      </div>
      <ScrollIndicator />
    </section>

    <StatsBar />
    <WhatWeDoSection />
    <EcosystemSection />
    <PortfolioSection />
    <ProgramsSection />
  </div>
);

export default HomePage;
