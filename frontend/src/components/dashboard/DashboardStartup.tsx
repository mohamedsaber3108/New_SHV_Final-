import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { CheckCircle2, Circle, Clock } from "lucide-react";
import { dashboardApi, type StartupDashboard } from "@/services/api";
import { useI18n, useT } from "@/i18n";

const milestoneIcon = { done: CheckCircle2, in_progress: Clock, todo: Circle } as const;

export const StartupDashboardView = ({ data }: { data: StartupDashboard | null }) => {
  const { t, tOr } = useI18n();
  if (!data) {
    return (
      <div className="rounded-xl border border-border bg-card p-6">
        <h2 className="font-display text-xl font-semibold text-foreground">{t("dash.noAppTitle")}</h2>
        <p className="mt-2 font-body text-sm text-text-secondary">{t("dash.v2.empty")}</p>
        <Link to="/apply?type=startup" className="mt-4 inline-block rounded-lg bg-primary px-5 py-2.5 font-body text-sm font-medium text-primary-foreground">
          {t("nav.apply")}
        </Link>
      </div>
    );
  }
  const { application, cohort, programs, milestones } = data;
  const done = milestones.filter((m) => m.status === "done").length;

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-display text-3xl font-bold text-foreground">{application.startup_name}</h1>
        <p className="mt-1 font-body text-sm text-text-secondary">
          {t("dash.appStatus")}: <span className="text-foreground">{t(`dash.status.${application.status}`)}</span>
          {application.track && <> · {t("apply.s.track")}: <span className="text-foreground">{t(`apply.track.${application.track}`)}</span></>}
        </p>
      </header>

      <section aria-labelledby="dash-programs">
        <h2 id="dash-programs" className="font-display text-xl font-semibold text-foreground">{t("gateway.programs.title")}</h2>
        {programs.length === 0 ? (
          <p className="mt-3 font-body text-sm text-text-secondary">{t("dash.v2.noPrograms")}</p>
        ) : (
          <ul className="mt-4 grid gap-4 md:grid-cols-2">
            {programs.map((p) => (
              <li key={p.id} className="rounded-xl border border-border bg-card p-5">
                <p className="font-mono text-[11px] uppercase tracking-widest text-text-secondary">{p.vendor}</p>
                <p className="mt-1 font-display text-lg font-semibold text-foreground">{p.name}</p>
                <p className="mt-2 font-body text-sm text-primary">{t(`dash.v2.program.${p.status}`)}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="dash-milestones">
        <h2 id="dash-milestones" className="font-display text-xl font-semibold text-foreground">{t("dash.v2.milestones")}</h2>
        {milestones.length === 0 ? (
          <p className="mt-3 font-body text-sm text-text-secondary">{t("dash.v2.noMilestones")}</p>
        ) : (
          <>
            <p className="mt-1 font-body text-sm text-text-secondary">{t("dash.v2.progress", { done, total: milestones.length })}</p>
            <ol className="mt-4 space-y-3">
              {milestones.map((m) => {
                const Icon = milestoneIcon[m.status];
                return (
                  <li key={m.title} className="flex items-center gap-3 rounded-xl border border-border bg-card px-5 py-3">
                    <Icon size={18} className={m.status === "done" ? "text-primary" : "text-text-secondary"} aria-hidden="true" />
                    <span className="flex-1 font-body text-sm text-foreground">{m.title}</span>
                    <span className="font-body text-xs text-text-secondary">{t(`dash.v2.milestone.${m.status}`)}</span>
                  </li>
                );
              })}
            </ol>
          </>
        )}
      </section>

      <section aria-labelledby="dash-cohort">
        <h2 id="dash-cohort" className="font-display text-xl font-semibold text-foreground">{t("dash.v2.cohort")}</h2>
        {cohort ? (
          <div className="mt-4 rounded-xl border border-border bg-card p-5">
            <p className="font-display text-lg font-semibold text-foreground">{cohort.name} — {tOr(`cohorts.names.${cohort.id}.theme`, cohort.theme)}</p>
            <p className="mt-1 font-body text-sm text-text-secondary">
              {cohort.dates_tba ? t("dash.v2.datesTba") : cohort.applications_open ? t("cohorts.applicationsOpen") : t(`cohorts.group.${cohort.status}`)}
            </p>
          </div>
        ) : (
          <p className="mt-3 font-body text-sm text-text-secondary">{t("dash.v2.noCohort")} <Link to="/cohorts" className="text-primary underline">{t("home.cohorts.see")}</Link></p>
        )}
      </section>
    </div>
  );
};

const DashboardStartup = () => {
  const t = useT();
  const { data, isLoading, isError } = useQuery({
    queryKey: ["dashboard", "startup"],
    queryFn: async () => (await dashboardApi.startup()).data.data,
  });
  if (isLoading) return <p className="font-body text-text-secondary" aria-busy="true">{t("dash.loading")}</p>;
  if (isError) return <p role="alert" className="font-body text-destructive">{t("dash.v2.error")}</p>;
  return <StartupDashboardView data={data ?? null} />;
};

export default DashboardStartup;
