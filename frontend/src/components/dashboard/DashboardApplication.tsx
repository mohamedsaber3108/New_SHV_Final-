import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FileText, Edit, MessageSquare } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { applicationApi } from "@/services/api";
import { useAuth } from "@/contexts/AuthContext";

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
      <span className="font-body text-sm text-foreground text-right max-w-[60%]">{String(value)}</span>
    </div>
  );
};

const DashboardApplication = () => {
  const { user } = useAuth();
  const [app, setApp] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    applicationApi.getMine()
      .then(({ data }) => setApp(data.data as Record<string, unknown>))
      .catch(() => setApp(null))
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <motion.div className="w-8 h-8 border-2 border-cyan border-t-transparent rounded-full"
          animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} />
      </div>
    );
  }

  if (!app) {
    return (
      <div className="text-center py-20">
        <FileText size={40} className="text-text-secondary mx-auto mb-4" />
        <h2 className="font-display font-bold text-xl text-foreground mb-2">No Application Found</h2>
        <p className="font-body text-sm text-text-secondary mb-6">You haven't submitted an application yet.</p>
        <a href="/apply" className="px-6 py-2.5 rounded-lg bg-cyan text-cyan-foreground font-body text-sm font-medium inline-flex items-center gap-2">Apply Now</a>
      </div>
    );
  }

  const status = (app.status as string) || "submitted";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display font-extrabold text-2xl text-foreground">My Application</h1>
        <span className={`px-4 py-1.5 rounded-full font-mono text-xs capitalize ${statusColors[status] || statusColors.submitted}`}>
          {status.replace("_", " ")}
        </span>
      </div>

      <Accordion type="multiple" defaultValue={["basics","problem","team","traction"]} className="space-y-3">
        <AccordionItem value="basics" className="glass rounded-xl px-6 border-0">
          <AccordionTrigger className="font-display font-semibold text-sm text-foreground hover:no-underline">Company Basics</AccordionTrigger>
          <AccordionContent>
            <Field label="Startup Name" value={app.startup_name as string} />
            <Field label="One-liner" value={app.one_liner as string} />
            <Field label="Website" value={app.website_url as string} />
            <Field label="Founded" value={app.founded_year as number} />
            <Field label="Sector" value={app.sector as string} />
            <Field label="Stage" value={app.stage as string} />
            <Field label="HQ Country" value={app.hq_country as string} />
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="problem" className="glass rounded-xl px-6 border-0">
          <AccordionTrigger className="font-display font-semibold text-sm text-foreground hover:no-underline">Problem & Solution</AccordionTrigger>
          <AccordionContent>
            <Field label="Problem" value={app.problem_statement as string} />
            <Field label="Solution" value={app.solution as string} />
            <Field label="Target Market" value={app.target_market as string} />
            <Field label="Business Model" value={app.business_model as string} />
            <Field label="Revenue Model" value={app.revenue_model as string} />
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="team" className="glass rounded-xl px-6 border-0">
          <AccordionTrigger className="font-display font-semibold text-sm text-foreground hover:no-underline">Team</AccordionTrigger>
          <AccordionContent>
            <Field label="Founder 1" value={app.founder1_name ? `${app.founder1_name} — ${app.founder1_role}` : null} />
            <Field label="Founder 2" value={app.founder2_name ? `${app.founder2_name} — ${app.founder2_role}` : null} />
            <Field label="Team Size" value={app.team_size as number} />
            <Field label="Background" value={app.team_background as string} />
            <Field label="Key Advisor" value={app.key_advisor as string} />
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="traction" className="glass rounded-xl px-6 border-0">
          <AccordionTrigger className="font-display font-semibold text-sm text-foreground hover:no-underline">Traction & Ask</AccordionTrigger>
          <AccordionContent>
            <Field label="MRR/ARR" value={app.mrr_arr as string} />
            <Field label="Users" value={app.num_users as string} />
            <Field label="Key Milestone" value={app.key_milestone as string} />
            <Field label="Looking For" value={(app.looking_for as string[])?.join(", ")} />
            <Field label="Source" value={app.hear_about_us as string} />
            <Field label="Notes" value={app.anything_else as string} />
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      {status === "submitted" && (
        <button className="glass rounded-xl px-5 py-3 flex items-center gap-2 font-body text-sm text-text-secondary hover:text-foreground transition-colors">
          <Edit size={14} /> Request Edit
        </button>
      )}

      <div className="glass rounded-xl p-6">
        <div className="flex items-center gap-2 mb-3">
          <MessageSquare size={16} className="text-cyan" />
          <h3 className="font-display font-semibold text-sm text-foreground">Notes from SHV Team</h3>
        </div>
        {app.admin_notes ? (
          <p className="font-body text-sm text-foreground">{app.admin_notes as string}</p>
        ) : (
          <p className="font-body text-sm text-text-secondary italic">No notes yet. We'll update you once your application is reviewed.</p>
        )}
      </div>
    </div>
  );
};

export default DashboardApplication;
