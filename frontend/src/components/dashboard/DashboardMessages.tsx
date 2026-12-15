import { Mail } from "lucide-react";
import { useT } from "@/i18n";
import { PanelEmpty } from "./DashboardStates";

/** No messages endpoint exists yet, so there is nothing to load: this panel is always the empty state. */
const DashboardMessages = () => {
  const t = useT();
  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-extrabold text-foreground">{t("dash.nav.messages")}</h1>
      <PanelEmpty icon={Mail} title={t("dash.noMessagesTitle")} body={t("dash.noMessages")} />
    </div>
  );
};

export default DashboardMessages;
