import BackgroundSystem from "./BackgroundSystem";
import Navbar from "./Navbar";
import Footer from "./Footer";
import CustomCursor from "./CustomCursor";
import { DEFAULT_SETTINGS, useSiteSettings } from "@/services/content";
import { useT } from "@/i18n";

const Layout = ({ children }: { children: React.ReactNode }) => {
  const t = useT();
  const { data: site = DEFAULT_SETTINGS } = useSiteSettings();
  // The announcement bar (Site settings) adds 2rem above the navbar.
  const hasBar = Boolean(site.announcement || site.announcement_ar);
  return (
    <div className="relative min-h-screen flex flex-col">
      <a
        href="#main"
        className="sr-only rounded-lg bg-primary px-4 py-2 font-body text-sm font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:start-4 focus:top-2 focus:z-[100] focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {t("common.skipToContent")}
      </a>
      <CustomCursor />
      <BackgroundSystem />
      <Navbar />
      <main id="main" tabIndex={-1} className={`relative z-10 flex-1 ${hasBar ? "pt-24" : "pt-16"} focus:outline-none`}>{children}</main>
      <Footer />
    </div>
  );
};

export default Layout;
