import { FileText, MessageSquare } from "lucide-react";
import { Link } from "react-router-dom";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { PanelEmpty, PanelError, PanelLoading, btnPrimary } from "./DashboardStates";
import StatusTimeline, { type StatusChange } from "./StatusTimeline";
import { useMyApplication } from "./useMyApplication";
import { useI18n } from "@/i18n";

const statusColors: Record<string, string> = {
  submitted: "bg-primary/10 text-primary",
  under_review: "bg-primary/10 text-primary",
  interview: "bg-primary/10 text-primary",
  accepted: "bg-primary text-primary-foreground",
  declined: "bg-surface-high text-foreground",
};

const Field = ({ label, value }: { label: string; value: string | number | null | undefined }) => {
  if (!value) return null;
  return (
    <div className="flex justify-between py-2 border-b border-border last:border-0">
      <span className="font-body text-xs text-text-secondary">{label}</span>
      <span className="font-body text-sm text-foreground text-end max-w-[60%]">{String(value)}</span>
    </div>
  );
};

const DashboardApplication = () => {
  const { t, tOr } = useI18n();
  const { data: app, isLoading, isError, refetch } = useMyApplication();

  if (isLoading) return <PanelLoading />;
  if (isError) return <PanelError onRetry={() => void refetch()} />;
  if (!app) {
    return (
      <PanelEmpty icon={FileText} title={t("dash.noAppTitle")} body={t("dash.noApp")}>
        <Link to="/apply?type=startup" className={btnPrimary}>{t("nav.apply")}</Link>
      </PanelEmpty>
    );
  }

  const status = (app.status as string) || "submitted";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display font-extrabold text-2xl text-foreground">{t("dash.nav.application")}</h1>
        <span className={`px-4 py-1.5 rounded-full font-mono text-xs ${statusColors[status] || statusColors.submitted}`}>
          {t(`dash.status.${status}`)}
        </span>
      </div>

      <section aria-labelledby="dash-timeline" className="scroll-rise rounded-2xl border border-border bg-card p-6">
        <h2 id="dash-timeline" className="mb-5 font-display text-base font-semibold text-foreground">{t("dash.timeline.title")}</h2>
        <StatusTimeline status={status} createdAt={app.created_at as string} updatedAt={app.updated_at as string} history={app.status_history as StatusChange[] | undefined} />
      </section>

      <Accordion type="multiple" defaultValue={["basics","problem","team","traction"]} className="space-y-3">
        <AccordionItem value="basics" className="rounded-2xl border border-border bg-card px-6">
          <AccordionTrigger className="font-display font-semibold text-sm text-foreground hover:no-underline">{t("apply.s.stepCompany")}</AccordionTrigger>
          <AccordionContent>
            <Field label={t("apply.s.startupName")} value={app.startup_name as string} />
            <Field label={t("apply.s.oneLiner")} value={app.one_liner as string} />
            <Field label={t("apply.s.websiteUrl")} value={app.website_url as string} />
            <Field label={t("apply.s.foundedYear")} value={app.founded_year as number} />
            <Field label={t("apply.s.sector")} value={app.sector as string} />
            <Field label={t("apply.s.stage")} value={app.stage as string} />
            <Field label={t("apply.s.hqCountry")} value={app.hq_country as string} />
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="problem" className="rounded-2xl border border-border bg-card px-6">
          <AccordionTrigger className="font-display font-semibold text-sm text-foreground hover:no-underline">{t("apply.s.stepProblem")}</AccordionTrigger>
          <AccordionContent>
            <Field label={t("apply.s.problem")} value={app.problem_statement as string} />
            <Field label={t("apply.s.solution")} value={app.solution as string} />
            <Field label={t("apply.s.targetMarket")} value={app.target_market as string} />
            <Field label={t("apply.s.businessModel")} value={app.business_model as string} />
            <Field label={t("apply.s.revenueModel")} value={app.revenue_model as string} />
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="team" className="rounded-2xl border border-border bg-card px-6">
          <AccordionTrigger className="font-display font-semibold text-sm text-foreground hover:no-underline">{t("apply.s.stepTeam")}</AccordionTrigger>
          <AccordionContent>
            <Field label={t("apply.s.founder1")} value={app.founder1_name ? `${app.founder1_name} — ${app.founder1_role}` : null} />
            <Field label={t("apply.s.founder2")} value={app.founder2_name ? `${app.founder2_name} — ${app.founder2_role}` : null} />
            <Field label={t("apply.s.teamSize")} value={app.team_size as number} />
            <Field label={t("apply.s.teamBackground")} value={app.team_background as string} />
            <Field label={t("apply.s.keyAdvisor")} value={app.key_advisor as string} />
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="traction" className="rounded-2xl border border-border bg-card px-6">
          <AccordionTrigger className="font-display font-semibold text-sm text-foreground hover:no-underline">{t("apply.s.stepTraction")}</AccordionTrigger>
          <AccordionContent>
            <Field label={t("apply.s.mrr")} value={app.mrr_arr as string} />
            <Field label={t("apply.s.numUsers")} value={app.num_users as string} />
            <Field label={t("apply.s.milestone")} value={app.key_milestone as string} />
            <Field label={t("apply.s.offerings")} value={((app.offerings as string[]) ?? []).map((o) => tOr(`apply.offering.${o}`, o)).join(", ")} />
            <Field label={t("apply.s.track")} value={app.track ? t(`dash.track.${app.track}`) : null} />
            <Field label={t("apply.s.aiUseCase")} value={app.ai_use_case as string} />
            <Field label={t("apply.s.hear")} value={app.hear_about_us as string} />
            <Field label={t("apply.s.anythingElse")} value={app.anything_else as string} />
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <div className="rounded-2xl border border-border bg-card p-6">
        <div className="flex items-center gap-2 mb-3">
          <MessageSquare size={16} aria-hidden="true" className="text-primary" />
          <h2 className="font-display font-semibold text-sm text-foreground">{t("dash.notesTitle")}</h2>
        </div>
        {app.admin_notes ? (
          <p className="font-body text-sm text-foreground">{app.admin_notes as string}</p>
        ) : (
          <p className="font-body text-sm text-text-secondary italic">{t("dash.notesEmpty")}</p>
        )}
      </div>
    </div>
  );
};

export default DashboardApplication;
