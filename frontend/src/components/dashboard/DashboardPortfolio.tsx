import { FolderOpen } from "lucide-react";
import { useT } from "@/i18n";
import { PanelEmpty } from "./DashboardStates";

/** No portfolio endpoint exists yet: this panel is a "coming soon" placeholder with no data to load. */
const DashboardPortfolio = () => {
  const t = useT();
  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-extrabold text-foreground">{t("dash.nav.portfolio")}</h1>
      <PanelEmpty icon={FolderOpen} title={t("dash.comingSoon")} body={t("dash.portfolioSoon")} />
    </div>
  );
};

export default DashboardPortfolio;
