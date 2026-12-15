import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, FileText, MessageSquare } from "lucide-react";
import { Link } from "react-router-dom";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { applicationApi } from "@/services/api";
import { useAuth } from "@/contexts/AuthContext";
import { useI18n } from "@/i18n";

const statusColors: Record<string, string> = {
  submitted: "bg-cyan/10 text-cyan",
  under_review: "bg-purple/10 text-purple",
  interview: "bg-gold/10 text-gold",
  accepted: "bg-green-500/10 text-green-400",
  declined: "bg-destructive/10 text-destructive",
};

const Field = ({ label, value }: { label: string; value: string | number | null | undefined }) => {
  if (!value) return null;
  return (
    <div className="flex justify-between py-2 border-b border-cyan/5 last:border-0">
      <span className="font-body text-xs text-text-secondary">{label}</span>
      <span className="font-body text-sm text-foreground text-end max-w-[60%]">{String(value)}</span>
    </div>
  );
};

const DashboardApplication = () => {
  const { user } = useAuth();
  const { t, tOr } = useI18n();
  const [app, setApp] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    setFailed(false);
    applicationApi.getMine()
      .then(({ data }) => setApp(data.data as Record<string, unknown>))
      .catch((err: { response?: { status?: number } }) => {
        // 404 means "no application yet". Anything else is a failure, not an empty state.
        if (err?.response?.status === 404) setApp(null);
        else setFailed(true);
      })
      .finally(() => setLoading(false));
  }, [user, attempt]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20" role="status" aria-busy="true">
        <span className="sr-only">{t("common.loading")}</span>
        <motion.div aria-hidden="true" className="w-8 h-8 border-2 border-cyan border-t-transparent rounded-full"
          animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} />
      </div>
    );
  }

  if (failed) {
    return (
      <div className="text-center py-20" role="alert">
        <AlertTriangle size={40} aria-hidden="true" className="text-destructive mx-auto mb-4" />
        <h2 className="font-display font-bold text-xl text-foreground mb-2">{t("dash.loadErrorTitle")}</h2>
        <p className="font-body text-sm text-text-secondary mb-6">{t("dash.loadErrorBody")}</p>
        <button type="button" onClick={() => setAttempt((n) => n + 1)} className="btn-press px-6 py-2.5 rounded-lg border border-primary/40 font-body text-sm text-primary hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{t("common.retry")}</button>
      </div>
    );
  }

  if (!app) {
    return (
      <div className="text-center py-20">
        <FileText size={40} aria-hidden="true" className="text-text-secondary mx-auto mb-4" />
        <h2 className="font-display font-bold text-xl text-foreground mb-2">{t("dash.noAppTitle")}</h2>
        <p className="font-body text-sm text-text-secondary mb-6">{t("dash.noApp")}</p>
        <Link to="/apply?type=startup" className="btn-press px-6 py-2.5 rounded-lg bg-cyan text-cyan-foreground font-body text-sm font-medium inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{t("nav.apply")}</Link>
      </div>
    );
  }

  const status = (app.status as string) || "submitted";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display font-extrabold text-2xl text-foreground">{t("dash.nav.application")}</h1>
        <span className={`px-4 py-1.5 rounded-full font-mono text-xs capitalize ${statusColors[status] || statusColors.submitted}`}>
          {t(`dash.status.${status}`)}
        </span>
      </div>

      <Accordion type="multiple" defaultValue={["basics","problem","team","traction"]} className="space-y-3">
        <AccordionItem value="basics" className="glass rounded-xl px-6 border-0">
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

        <AccordionItem value="problem" className="glass rounded-xl px-6 border-0">
          <AccordionTrigger className="font-display font-semibold text-sm text-foreground hover:no-underline">{t("apply.s.stepProblem")}</AccordionTrigger>
          <AccordionContent>
            <Field label={t("apply.s.problem")} value={app.problem_statement as string} />
            <Field label={t("apply.s.solution")} value={app.solution as string} />
            <Field label={t("apply.s.targetMarket")} value={app.target_market as string} />
            <Field label={t("apply.s.businessModel")} value={app.business_model as string} />
            <Field label={t("apply.s.revenueModel")} value={app.revenue_model as string} />
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="team" className="glass rounded-xl px-6 border-0">
          <AccordionTrigger className="font-display font-semibold text-sm text-foreground hover:no-underline">{t("apply.s.stepTeam")}</AccordionTrigger>
          <AccordionContent>
            <Field label={t("apply.s.founder1")} value={app.founder1_name ? `${app.founder1_name} — ${app.founder1_role}` : null} />
            <Field label={t("apply.s.founder2")} value={app.founder2_name ? `${app.founder2_name} — ${app.founder2_role}` : null} />
            <Field label={t("apply.s.teamSize")} value={app.team_size as number} />
            <Field label={t("apply.s.teamBackground")} value={app.team_background as string} />
            <Field label={t("apply.s.keyAdvisor")} value={app.key_advisor as string} />
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="traction" className="glass rounded-xl px-6 border-0">
          <AccordionTrigger className="font-display font-semibold text-sm text-foreground hover:no-underline">{t("apply.s.stepTraction")}</AccordionTrigger>
          <AccordionContent>
            <Field label={t("apply.s.mrr")} value={app.mrr_arr as string} />
            <Field label={t("apply.s.numUsers")} value={app.num_users as string} />
            <Field label={t("apply.s.milestone")} value={app.key_milestone as string} />
            <Field label={t("apply.s.offerings")} value={((app.offerings as string[]) ?? []).map((o) => tOr(`apply.offering.${o}`, o)).join(", ")} />
            <Field label={t("apply.s.track")} value={app.track ? t(`apply.track.${app.track}`) : null} />
            <Field label={t("apply.s.aiUseCase")} value={app.ai_use_case as string} />
            <Field label={t("apply.s.hear")} value={app.hear_about_us as string} />
            <Field label={t("apply.s.anythingElse")} value={app.anything_else as string} />
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <div className="glass rounded-xl p-6">
        <div className="flex items-center gap-2 mb-3">
          <MessageSquare size={16} className="text-cyan" />
          <h3 className="font-display font-semibold text-sm text-foreground">{t("dash.notesTitle")}</h3>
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
