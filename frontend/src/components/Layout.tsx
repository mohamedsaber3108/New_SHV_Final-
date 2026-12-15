import BackgroundSystem from "./BackgroundSystem";
import Navbar from "./Navbar";
import Footer from "./Footer";
import CustomCursor from "./CustomCursor";
import { DEFAULT_SETTINGS, useSiteSettings } from "@/services/content";

const Layout = ({ children }: { children: React.ReactNode }) => {
  const { data: site = DEFAULT_SETTINGS } = useSiteSettings();
  // The announcement bar (Site settings) adds 2rem above the navbar.
  const hasBar = Boolean(site.announcement || site.announcement_ar);
  return (
    <div className="relative min-h-screen flex flex-col">
      <CustomCursor />
      <BackgroundSystem />
      <Navbar />
      <main id="main" tabIndex={-1} className={`relative z-10 flex-1 ${hasBar ? "pt-24" : "pt-16"} focus:outline-none`}>{children}</main>
      <Footer />
    </div>
  );
};

export default Layout;
