import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { CheckCircle2, Circle, Clock } from "lucide-react";
import { dashboardApi, type StartupDashboard } from "@/services/api";

const programStatus: Record<string, string> = {
  pending: "Waiting for activation",
  activated: "Activated",
  converted: "Converted to paid",
};
const milestoneIcon = { done: CheckCircle2, in_progress: Clock, todo: Circle } as const;
const milestoneLabel = { done: "Done", in_progress: "In progress", todo: "To do" } as const;

export const StartupDashboardView = ({ data }: { data: StartupDashboard | null }) => {
  if (!data) {
    return (
      <div className="rounded-xl border border-border bg-card p-6">
        <h2 className="font-display text-xl font-semibold text-foreground">No application yet</h2>
        <p className="mt-2 font-body text-sm text-text-secondary">Apply once and your programs and milestones appear here.</p>
        <Link to="/apply?type=startup" className="mt-4 inline-block rounded-lg bg-primary px-5 py-2.5 font-body text-sm font-medium text-primary-foreground">
          Apply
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
          Application status: <span className="text-foreground">{application.status.replace("_", " ")}</span>
          {application.track && <> · Track: <span className="text-foreground capitalize">{application.track}</span></>}
        </p>
      </header>

      <section aria-labelledby="dash-programs">
        <h2 id="dash-programs" className="font-display text-xl font-semibold text-foreground">Programs</h2>
        {programs.length === 0 ? (
          <p className="mt-3 font-body text-sm text-text-secondary">No programs yet. We match you when programs go live.</p>
        ) : (
          <ul className="mt-4 grid gap-4 md:grid-cols-2">
            {programs.map((p) => (
              <li key={p.id} className="rounded-xl border border-border bg-card p-5">
                <p className="font-mono text-[11px] uppercase tracking-widest text-text-secondary">{p.vendor}</p>
                <p className="mt-1 font-display text-lg font-semibold text-foreground">{p.name}</p>
                <p className="mt-2 font-body text-sm text-primary">{programStatus[p.status]}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="dash-milestones">
        <h2 id="dash-milestones" className="font-display text-xl font-semibold text-foreground">Implementation milestones</h2>
        {milestones.length === 0 ? (
          <p className="mt-3 font-body text-sm text-text-secondary">Your implementation plan appears here once SHV Solutions starts.</p>
        ) : (
          <>
            <p className="mt-1 font-body text-sm text-text-secondary">{done} of {milestones.length} done</p>
            <ol className="mt-4 space-y-3">
              {milestones.map((m) => {
                const Icon = milestoneIcon[m.status];
                return (
                  <li key={m.title} className="flex items-center gap-3 rounded-xl border border-border bg-card px-5 py-3">
                    <Icon size={18} className={m.status === "done" ? "text-primary" : "text-text-secondary"} aria-hidden="true" />
                    <span className="flex-1 font-body text-sm text-foreground">{m.title}</span>
                    <span className="font-body text-xs text-text-secondary">{milestoneLabel[m.status]}</span>
                  </li>
                );
              })}
            </ol>
          </>
        )}
      </section>

      <section aria-labelledby="dash-cohort">
        <h2 id="dash-cohort" className="font-display text-xl font-semibold text-foreground">Cohort</h2>
        {cohort ? (
          <div className="mt-4 rounded-xl border border-border bg-card p-5">
            <p className="font-display text-lg font-semibold text-foreground">{cohort.name} — {cohort.theme}</p>
            <p className="mt-1 font-body text-sm text-text-secondary">
              {cohort.dates_tba ? "Dates to be announced." : cohort.applications_open ? "Applications are open." : cohort.status}
            </p>
          </div>
        ) : (
          <p className="mt-3 font-body text-sm text-text-secondary">You are not in a cohort yet. <Link to="/cohorts" className="text-primary underline">See cohorts</Link></p>
        )}
      </section>
    </div>
  );
};

const DashboardStartup = () => {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["dashboard", "startup"],
    queryFn: async () => (await dashboardApi.startup()).data.data,
  });
  if (isLoading) return <p className="font-body text-text-secondary" aria-busy="true">Loading…</p>;
  if (isError) return <p role="alert" className="font-body text-destructive">We could not load your dashboard. Try again later.</p>;
  return <StartupDashboardView data={data ?? null} />;
};

export default DashboardStartup;
