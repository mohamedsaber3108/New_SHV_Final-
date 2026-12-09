import SEO from "@/components/SEO";
import AboutMission from "@/components/about/AboutMission";
import AboutModel from "@/components/about/AboutModel";
import AboutValues from "@/components/about/AboutValues";
import AboutTeam from "@/components/about/AboutTeam";
import AboutTimeline from "@/components/about/AboutTimeline";

const AboutPage = () => (
  <div>
    <SEO
      title="About"
      description="SHV closes the gap between global technology and MENA & Africa's builders: Gateway, Implementation, Cohorts, Portfolio."
      path="/about"
    />
    <AboutMission />
    <AboutModel />
    <AboutValues />
    <AboutTeam />
    <AboutTimeline />
  </div>
);

export default AboutPage;
