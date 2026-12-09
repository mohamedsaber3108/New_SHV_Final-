import SEO from "@/components/SEO";
import AboutMission from "@/components/about/AboutMission";
import AboutModel from "@/components/about/AboutModel";
import AboutValues from "@/components/about/AboutValues";
import AboutTeam from "@/components/about/AboutTeam";
import AboutTimeline from "@/components/about/AboutTimeline";

const AboutPage = () => (
  <div>
    <SEO
      page="about"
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
