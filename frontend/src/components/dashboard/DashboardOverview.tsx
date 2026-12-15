import { Link } from "react-router-dom";
import { FileText } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useI18n } from "@/i18n";
import { PanelEmpty, PanelError, PanelLoading, btnPrimary } from "./DashboardStates";
import StatusTimeline, { type StatusChange } from "./StatusTimeline";
import { useMyApplication } from "./useMyApplication";

const DashboardOverview = () => {
  const { user } = useAuth();
  const { t } = useI18n();
  const displayName = user?.full_name || user?.email?.split("@")[0] || "";
  const { data: app, isLoading, isError, refetch } = useMyApplication();
  const status = (app?.status as string) || "submitted";

  return (
    <div className="space-y-8">
      <div>
        <h1 className="mb-1 font-display text-2xl font-extrabold text-foreground md:text-3xl">
          {displayName ? t("dash.welcome", { name: displayName }) : t("dash.welcomeNoName")}
        </h1>
        <p className="font-body text-sm text-text-secondary">{t("dash.overviewSub")}</p>
      </div>

      <section aria-labelledby="dash-overview-status">
        {isLoading ? (
          <PanelLoading rows={2} />
        ) : isError ? (
          <PanelError onRetry={() => void refetch()} />
        ) : !app ? (
          <PanelEmpty icon={FileText} title={t("dash.noAppTitle")} body={t("dash.noApp")}>
            <Link to="/apply?type=startup" className={btnPrimary}>{t("nav.apply")}</Link>
          </PanelEmpty>
        ) : (
          <div className="scroll-rise rounded-2xl border border-border bg-card p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2 id="dash-overview-status" className="font-display font-semibold text-foreground">{t("dash.appStatus")}</h2>
              <span className="rounded-full bg-primary/10 px-3 py-1 font-mono text-[11px] text-primary">{t(`dash.status.${status}`)}</span>
            </div>
            <StatusTimeline status={status} createdAt={app.created_at as string} updatedAt={app.updated_at as string} history={app.status_history as StatusChange[] | undefined} />
            <Link to="/dashboard/application" className="mt-5 inline-flex min-h-[44px] items-center font-body text-sm text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              {t("dash.nav.application")}
            </Link>
          </div>
        )}
      </section>
    </div>
  );
};

export default DashboardOverview;
