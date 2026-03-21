import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, ArrowRight, Check, ChevronDown, Search,
  Cloud, Wrench, Package, GraduationCap, Handshake, DollarSign,
  Sparkles, Rocket, Globe, Users, Briefcase, Lightbulb,
  Cpu, Heart, BookOpen, Truck, Leaf, Shield, BarChart3,
} from "lucide-react";
import { applicationApi } from "@/services/api";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

const STORAGE_KEY = "shv_apply_draft";

const sectorOptions = [
  { value: "AI", icon: Cpu }, { value: "FinTech", icon: DollarSign },
  { value: "SaaS", icon: Cloud }, { value: "HealthTech", icon: Heart },
  { value: "EdTech", icon: BookOpen }, { value: "Climate", icon: Leaf },
  { value: "Logistics", icon: Truck }, { value: "AgriTech", icon: Leaf },
  { value: "DeepTech", icon: Rocket }, { value: "Security", icon: Shield },
  { value: "Other", icon: Lightbulb },
];

const stageOptions = ["Pre-Seed", "Seed", "Pre-Series A", "Series A"];
const businessModels = ["B2B", "B2C", "B2B2C", "Marketplace", "SaaS"];
const mrrRanges = ["Pre-revenue", "$0–$5K", "$5K–$20K", "$20K–$50K", "$50K–$100K", "$100K+"];

const lookingForOptions = [
  { id: "cloud", label: "Cloud Credits", icon: Cloud },
  { id: "consulting", label: "Consulting", icon: Wrench },
  { id: "saas", label: "SaaS Tools", icon: Package },
  { id: "program", label: "Program", icon: GraduationCap },
  { id: "network", label: "Network", icon: Handshake },
  { id: "cash", label: "Cash", icon: DollarSign },
];

const countries = [
  "🇸🇦 Saudi Arabia","🇦🇪 UAE","🇪🇬 Egypt","🇳🇬 Nigeria","🇬🇭 Ghana","🇰🇪 Kenya",
  "🇿🇦 South Africa","🇮🇳 India","🇵🇰 Pakistan","🇸🇬 Singapore","🇯🇵 Japan",
  "🇺🇸 USA","🇬🇧 UK","🇩🇪 Germany","🇫🇷 France","🇧🇷 Brazil","🇨🇦 Canada",
  "🇦🇺 Australia","🇮🇩 Indonesia","🇲🇾 Malaysia","🇹🇷 Turkey","🇯🇴 Jordan",
  "🇧🇭 Bahrain","🇶🇦 Qatar","🇴🇲 Oman","🇰🇼 Kuwait","🇲🇦 Morocco","🇹🇳 Tunisia",
  "🇷🇼 Rwanda","🇪🇹 Ethiopia","🇺🇬 Uganda","🇹🇿 Tanzania","Other",
];

const stepTitles = ["Company Basics","Problem & Solution","Team","Traction & Ask","Review & Submit"];

interface FormData {
  startupName: string; oneLiner: string; websiteUrl: string; foundedYear: string;
  sector: string; stage: string; hqCountry: string; problemStatement: string;
  solution: string; targetMarket: string; businessModel: string; revenueModel: string;
  founder1Name: string; founder1Role: string; founder1Linkedin: string;
  founder2Name: string; founder2Role: string; founder2Linkedin: string;
  teamSize: number; teamBackground: string; keyAdvisor: string;
  mrrArr: string; numUsers: string; keyMilestone: string;
  lookingFor: string[]; hearAboutUs: string; anythingElse: string;
}

const emptyForm: FormData = {
  startupName:"",oneLiner:"",websiteUrl:"",foundedYear:"",sector:"",stage:"",hqCountry:"",
  problemStatement:"",solution:"",targetMarket:"",businessModel:"",revenueModel:"",
  founder1Name:"",founder1Role:"",founder1Linkedin:"",
  founder2Name:"",founder2Role:"",founder2Linkedin:"",
  teamSize:5,teamBackground:"",keyAdvisor:"",
  mrrArr:"",numUsers:"",keyMilestone:"",lookingFor:[],hearAboutUs:"",anythingElse:"",
};

const FieldLabel = ({ children, required }: { children: React.ReactNode; required?: boolean }) => (
  <label className="block font-body text-sm text-foreground mb-1.5">
    {children}{required && <span className="text-destructive ml-0.5">*</span>}
  </label>
);

const TextInput = ({ value, onChange, placeholder, maxLength, error }: { value: string; onChange: (v: string) => void; placeholder?: string; maxLength?: number; error?: string }) => (
  <div>
    <input value={value} onChange={(e) => onChange(e.target.value.slice(0, maxLength))} placeholder={placeholder}
      className={`w-full glass rounded-lg px-4 py-2.5 font-body text-sm text-foreground placeholder:text-text-secondary focus:outline-none focus:ring-1 focus:ring-cyan transition-all ${error ? "ring-1 ring-destructive" : ""}`} />
    <div className="flex justify-between mt-1">
      {error && <span className="font-body text-xs text-destructive">{error}</span>}
      {maxLength && <span className="font-mono text-[10px] text-text-secondary ml-auto">{value.length}/{maxLength}</span>}
    </div>
  </div>
);

const TextArea = ({ value, onChange, placeholder, maxLength, error, rows = 4 }: { value: string; onChange: (v: string) => void; placeholder?: string; maxLength?: number; error?: string; rows?: number }) => (
  <div>
    <textarea value={value} onChange={(e) => onChange(e.target.value.slice(0, maxLength))} placeholder={placeholder} rows={rows}
      className={`w-full glass rounded-lg px-4 py-2.5 font-body text-sm text-foreground placeholder:text-text-secondary focus:outline-none focus:ring-1 focus:ring-cyan transition-all resize-none ${error ? "ring-1 ring-destructive" : ""}`} />
    <div className="flex justify-between mt-1">
      {error && <span className="font-body text-xs text-destructive">{error}</span>}
      {maxLength && <span className="font-mono text-[10px] text-text-secondary ml-auto">{value.length}/{maxLength}</span>}
    </div>
  </div>
);

const SelectDropdown = ({ value, onChange, options, placeholder, error }: { value: string; onChange: (v: string) => void; options: string[]; placeholder?: string; error?: string }) => (
  <div>
    <div className="relative">
      <select value={value} onChange={(e) => onChange(e.target.value)}
        className={`w-full glass rounded-lg px-4 py-2.5 font-body text-sm text-foreground appearance-none focus:outline-none focus:ring-1 focus:ring-cyan transition-all bg-transparent ${!value ? "text-text-secondary" : ""} ${error ? "ring-1 ring-destructive" : ""}`}>
        <option value="" className="bg-surface text-text-secondary">{placeholder || "Select..."}</option>
        {options.map((o) => <option key={o} value={o} className="bg-surface text-foreground">{o}</option>)}
      </select>
      <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none" />
    </div>
    {error && <span className="font-body text-xs text-destructive mt-1 block">{error}</span>}
  </div>
);

const SearchableDropdown = ({ value, onChange, options, placeholder, error }: { value: string; onChange: (v: string) => void; options: string[]; placeholder?: string; error?: string }) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const filtered = options.filter((o) => o.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen(!open)}
        className={`w-full glass rounded-lg px-4 py-2.5 font-body text-sm text-left flex items-center justify-between focus:outline-none focus:ring-1 focus:ring-cyan transition-all ${value ? "text-foreground" : "text-text-secondary"} ${error ? "ring-1 ring-destructive" : ""}`}>
        {value || placeholder || "Select..."}<ChevronDown size={14} className="text-text-secondary" />
      </button>
      {error && <span className="font-body text-xs text-destructive mt-1 block">{error}</span>}
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
            className="absolute z-50 top-full mt-1 w-full glass rounded-lg border border-cyan/10 max-h-56 overflow-hidden">
            <div className="p-2 border-b border-cyan/10">
              <div className="flex items-center gap-2 glass rounded-md px-3 py-1.5">
                <Search size={12} className="text-text-secondary" />
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search..."
                  className="bg-transparent font-body text-xs text-foreground placeholder:text-text-secondary focus:outline-none w-full" autoFocus />
              </div>
            </div>
            <div className="overflow-y-auto max-h-44">
              {filtered.map((o) => (
                <button key={o} type="button" onClick={() => { onChange(o); setOpen(false); setQuery(""); }}
                  className={`w-full text-left px-4 py-2 font-body text-sm hover:bg-cyan/5 transition-colors ${value === o ? "text-cyan" : "text-foreground"}`}>{o}</button>
              ))}
              {filtered.length === 0 && <p className="px-4 py-3 font-body text-xs text-text-secondary">No results</p>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const Step1 = ({ data, update, errors }: { data: FormData; update: (k: keyof FormData, v: unknown) => void; errors: Record<string, string> }) => (
  <div className="space-y-5">
    <div><FieldLabel required>Startup Name</FieldLabel><TextInput value={data.startupName} onChange={(v) => update("startupName", v)} placeholder="e.g. NeuralCart" error={errors.startupName} /></div>
    <div><FieldLabel required>One-liner</FieldLabel><TextInput value={data.oneLiner} onChange={(v) => update("oneLiner", v)} placeholder="Describe your startup in one sentence" maxLength={150} error={errors.oneLiner} /></div>
    <div><FieldLabel>Website URL</FieldLabel><TextInput value={data.websiteUrl} onChange={(v) => update("websiteUrl", v)} placeholder="https://..." /></div>
    <div className="grid sm:grid-cols-2 gap-5">
      <div><FieldLabel>Founded Year</FieldLabel><SelectDropdown value={data.foundedYear} onChange={(v) => update("foundedYear", v)} options={Array.from({ length: 10 }, (_, i) => String(2025 - i))} placeholder="Year" /></div>
      <div><FieldLabel required>Stage</FieldLabel><SelectDropdown value={data.stage} onChange={(v) => update("stage", v)} options={stageOptions} placeholder="Select stage" error={errors.stage} /></div>
    </div>
    <div>
      <FieldLabel required>Sector</FieldLabel>
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
        {sectorOptions.map((s) => {
          const active = data.sector === s.value;
          return (
            <button key={s.value} type="button" onClick={() => update("sector", s.value)}
              className={`glass rounded-lg px-3 py-2.5 flex items-center gap-2 font-body text-xs transition-all ${active ? "border-glow text-cyan" : "text-text-secondary hover:text-foreground"}`}>
              <s.icon size={14} />{s.value}
            </button>
          );
        })}
      </div>
      {errors.sector && <span className="font-body text-xs text-destructive mt-1 block">{errors.sector}</span>}
    </div>
    <div><FieldLabel required>HQ Country</FieldLabel><SearchableDropdown value={data.hqCountry} onChange={(v) => update("hqCountry", v)} options={countries} placeholder="Search country..." error={errors.hqCountry} /></div>
  </div>
);

const Step2 = ({ data, update, errors }: { data: FormData; update: (k: keyof FormData, v: unknown) => void; errors: Record<string, string> }) => (
  <div className="space-y-5">
    <div><FieldLabel required>Problem Statement</FieldLabel><TextArea value={data.problemStatement} onChange={(v) => update("problemStatement", v)} placeholder="What problem are you solving?" maxLength={500} error={errors.problemStatement} /></div>
    <div><FieldLabel required>Your Solution</FieldLabel><TextArea value={data.solution} onChange={(v) => update("solution", v)} placeholder="How does your product solve this?" maxLength={500} error={errors.solution} /></div>
    <div><FieldLabel>Target Market</FieldLabel><TextInput value={data.targetMarket} onChange={(v) => update("targetMarket", v)} placeholder="e.g. SMBs in MENA" /></div>
    <div className="grid sm:grid-cols-2 gap-5">
      <div><FieldLabel required>Business Model</FieldLabel><SelectDropdown value={data.businessModel} onChange={(v) => update("businessModel", v)} options={businessModels} placeholder="Select model" error={errors.businessModel} /></div>
      <div><FieldLabel>Revenue Model</FieldLabel><TextInput value={data.revenueModel} onChange={(v) => update("revenueModel", v)} placeholder="e.g. Subscription" /></div>
    </div>
  </div>
);

const Step3 = ({ data, update, errors }: { data: FormData; update: (k: keyof FormData, v: unknown) => void; errors: Record<string, string> }) => (
  <div className="space-y-5">
    <div className="glass rounded-xl p-5 space-y-4">
      <h4 className="font-display font-semibold text-sm text-foreground">Founder 1 <span className="text-destructive">*</span></h4>
      <TextInput value={data.founder1Name} onChange={(v) => update("founder1Name", v)} placeholder="Full name" error={errors.founder1Name} />
      <TextInput value={data.founder1Role} onChange={(v) => update("founder1Role", v)} placeholder="Role (e.g. CEO)" error={errors.founder1Role} />
      <TextInput value={data.founder1Linkedin} onChange={(v) => update("founder1Linkedin", v)} placeholder="LinkedIn URL" />
    </div>
    <div className="glass rounded-xl p-5 space-y-4">
      <h4 className="font-display font-semibold text-sm text-text-secondary">Founder 2 <span className="text-text-secondary text-xs">(optional)</span></h4>
      <TextInput value={data.founder2Name} onChange={(v) => update("founder2Name", v)} placeholder="Full name" />
      <TextInput value={data.founder2Role} onChange={(v) => update("founder2Role", v)} placeholder="Role" />
      <TextInput value={data.founder2Linkedin} onChange={(v) => update("founder2Linkedin", v)} placeholder="LinkedIn URL" />
    </div>
    <div>
      <FieldLabel>Team Size</FieldLabel>
      <div className="flex items-center gap-4">
        <input type="range" min={1} max={50} value={data.teamSize} onChange={(e) => update("teamSize", Number(e.target.value))} className="flex-1 accent-cyan" />
        <span className="font-mono text-sm text-cyan w-12 text-right">{data.teamSize}{data.teamSize >= 50 ? "+" : ""}</span>
      </div>
    </div>
    <div><FieldLabel>Team Background</FieldLabel><TextArea value={data.teamBackground} onChange={(v) => update("teamBackground", v)} placeholder="Brief summary of the team's experience" maxLength={500} rows={3} /></div>
    <div><FieldLabel>Key Advisor</FieldLabel><TextInput value={data.keyAdvisor} onChange={(v) => update("keyAdvisor", v)} placeholder="Name and why they're notable" /></div>
  </div>
);

const Step4 = ({ data, update, errors }: { data: FormData; update: (k: keyof FormData, v: unknown) => void; errors: Record<string, string> }) => {
  const toggleLookingFor = (id: string) => {
    const current = data.lookingFor;
    update("lookingFor", current.includes(id) ? current.filter((x) => x !== id) : [...current, id]);
  };
  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-2 gap-5">
        <div><FieldLabel>Current MRR/ARR</FieldLabel><SelectDropdown value={data.mrrArr} onChange={(v) => update("mrrArr", v)} options={mrrRanges} placeholder="Select range" /></div>
        <div><FieldLabel>Number of Users/Customers</FieldLabel><TextInput value={data.numUsers} onChange={(v) => update("numUsers", v)} placeholder="e.g. 500 users" /></div>
      </div>
      <div><FieldLabel>Key Milestone Achieved</FieldLabel><TextInput value={data.keyMilestone} onChange={(v) => update("keyMilestone", v)} placeholder="e.g. Launched MVP" /></div>
      <div>
        <FieldLabel required>What are you looking for?</FieldLabel>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {lookingForOptions.map((o) => {
            const active = data.lookingFor.includes(o.id);
            return (
              <button key={o.id} type="button" onClick={() => toggleLookingFor(o.id)}
                className={`glass rounded-lg px-4 py-3 flex items-center gap-2 font-body text-xs transition-all ${active ? "border-glow text-cyan" : "text-text-secondary hover:text-foreground"}`}>
                {active && <Check size={12} className="text-cyan" />}
                <o.icon size={14} />{o.label}
              </button>
            );
          })}
        </div>
        {errors.lookingFor && <span className="font-body text-xs text-destructive mt-1 block">{errors.lookingFor}</span>}
      </div>
      <div><FieldLabel>How did you hear about us?</FieldLabel><TextInput value={data.hearAboutUs} onChange={(v) => update("hearAboutUs", v)} placeholder="e.g. LinkedIn, referral" /></div>
      <div><FieldLabel>Anything else?</FieldLabel><TextArea value={data.anythingElse} onChange={(v) => update("anythingElse", v)} placeholder="Anything you'd like us to know" maxLength={500} rows={3} /></div>
    </div>
  );
};

const ReviewField = ({ label, value }: { label: string; value: string | undefined }) => {
  if (!value) return null;
  return (
    <div className="flex justify-between py-2 border-b border-cyan/5 last:border-0">
      <span className="font-body text-xs text-text-secondary">{label}</span>
      <span className="font-body text-sm text-foreground text-right max-w-[60%]">{value}</span>
    </div>
  );
};

const Step5 = ({ data, onEdit, confirmed, setConfirmed }: { data: FormData; onEdit: (step: number) => void; confirmed: boolean; setConfirmed: (v: boolean) => void }) => (
  <div className="space-y-6">
    {[
      { title: "Company Basics", step: 0, fields: [{ l: "Startup", v: data.startupName },{ l: "One-liner", v: data.oneLiner },{ l: "Website", v: data.websiteUrl },{ l: "Founded", v: data.foundedYear },{ l: "Sector", v: data.sector },{ l: "Stage", v: data.stage },{ l: "HQ", v: data.hqCountry }] },
      { title: "Problem & Solution", step: 1, fields: [{ l: "Problem", v: data.problemStatement },{ l: "Solution", v: data.solution },{ l: "Target Market", v: data.targetMarket },{ l: "Business Model", v: data.businessModel },{ l: "Revenue Model", v: data.revenueModel }] },
      { title: "Team", step: 2, fields: [{ l: "Founder 1", v: data.founder1Name ? `${data.founder1Name} — ${data.founder1Role}` : "" },{ l: "Founder 2", v: data.founder2Name ? `${data.founder2Name} — ${data.founder2Role}` : "" },{ l: "Team Size", v: String(data.teamSize) },{ l: "Key Advisor", v: data.keyAdvisor }] },
      { title: "Traction & Ask", step: 3, fields: [{ l: "MRR/ARR", v: data.mrrArr },{ l: "Users", v: data.numUsers },{ l: "Milestone", v: data.keyMilestone },{ l: "Looking For", v: data.lookingFor.join(", ") },{ l: "Source", v: data.hearAboutUs }] },
    ].map((section) => (
      <div key={section.title} className="glass rounded-xl p-5">
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-display font-semibold text-sm text-foreground">{section.title}</h4>
          <button type="button" onClick={() => onEdit(section.step)} className="font-mono text-[10px] text-cyan hover:underline">Edit</button>
        </div>
        {section.fields.map((f) => <ReviewField key={f.l} label={f.l} value={f.v} />)}
      </div>
    ))}
    <label className="flex items-start gap-3 cursor-pointer glass rounded-xl p-4">
      <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} className="mt-0.5 accent-cyan" />
      <span className="font-body text-sm text-text-secondary">I confirm all information is accurate and I agree to be contacted by Start Hub Ventures.</span>
    </label>
  </div>
);

const Confetti = () => {
  const particles = Array.from({ length: 50 }, (_, i) => ({ id: i, x: Math.random() * 100, delay: Math.random() * 0.5, color: ["hsl(187 100% 50%)","hsl(271 91% 65%)","hsl(38 92% 50%)"][i % 3], duration: 1 + Math.random() * 1.5 }));
  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      {particles.map((p) => (
        <motion.div key={p.id} className="absolute w-2 h-2 rounded-full" style={{ left: `${p.x}%`, top: "-2%", backgroundColor: p.color }}
          initial={{ y: 0, opacity: 1, rotate: 0 }} animate={{ y: "100vh", opacity: 0, rotate: 360 + Math.random() * 360 }} transition={{ duration: p.duration, delay: p.delay, ease: "easeIn" }} />
      ))}
    </div>
  );
};

const ApplyPage = () => {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<FormData>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    try { const saved = localStorage.getItem(STORAGE_KEY); if (saved) setData(JSON.parse(saved)); } catch {}
  }, []);

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }, [data]);

  const update = useCallback((key: keyof FormData, value: unknown) => {
    setData((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => { const next = { ...prev }; delete next[key]; return next; });
  }, []);

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (step === 0) { if (!data.startupName.trim()) e.startupName = "Required"; if (!data.oneLiner.trim()) e.oneLiner = "Required"; if (!data.sector) e.sector = "Select a sector"; if (!data.stage) e.stage = "Select a stage"; if (!data.hqCountry) e.hqCountry = "Select a country"; }
    if (step === 1) { if (!data.problemStatement.trim()) e.problemStatement = "Required"; if (!data.solution.trim()) e.solution = "Required"; if (!data.businessModel) e.businessModel = "Required"; }
    if (step === 2) { if (!data.founder1Name.trim()) e.founder1Name = "Required"; if (!data.founder1Role.trim()) e.founder1Role = "Required"; }
    if (step === 3) { if (data.lookingFor.length === 0) e.lookingFor = "Select at least one"; }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => { if (validate()) setStep((s) => Math.min(s + 1, 4)); };
  const back = () => setStep((s) => Math.max(s - 1, 0));

  const submit = async () => {
    if (!confirmed) { toast({ title: "Please confirm", description: "Check the confirmation box before submitting.", variant: "destructive" }); return; }
    setSubmitting(true);
    try {
      await applicationApi.submit({
        startup_name: data.startupName.trim(),
        one_liner: data.oneLiner.trim(),
        website_url: data.websiteUrl.trim() || undefined,
        founded_year: data.foundedYear ? Number(data.foundedYear) : undefined,
        sector: data.sector, stage: data.stage, hq_country: data.hqCountry,
        problem_statement: data.problemStatement.trim(),
        solution: data.solution.trim(),
        target_market: data.targetMarket.trim() || undefined,
        business_model: data.businessModel,
        revenue_model: data.revenueModel.trim() || undefined,
        founder1_name: data.founder1Name.trim(), founder1_role: data.founder1Role.trim(),
        founder1_linkedin: data.founder1Linkedin.trim() || undefined,
        founder2_name: data.founder2Name.trim() || undefined, founder2_role: data.founder2Role.trim() || undefined,
        founder2_linkedin: data.founder2Linkedin.trim() || undefined,
        team_size: data.teamSize, team_background: data.teamBackground.trim() || undefined,
        key_advisor: data.keyAdvisor.trim() || undefined,
        mrr_arr: data.mrrArr || undefined, num_users: data.numUsers.trim() || undefined,
        key_milestone: data.keyMilestone.trim() || undefined,
        looking_for: data.lookingFor,
        hear_about_us: data.hearAboutUs.trim() || undefined,
        anything_else: data.anythingElse.trim() || undefined,
      });
      localStorage.removeItem(STORAGE_KEY);
      setSubmitted(true); setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 3000);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || "Please try again.";
      toast({ title: "Submission failed", description: msg, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        {showConfetti && <Confetti />}
        <motion.div className="text-center max-w-md mx-auto px-6" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}>
          <motion.div className="w-20 h-20 rounded-full bg-cyan/10 flex items-center justify-center mx-auto mb-6"
            animate={{ boxShadow: ["0 0 0px hsl(187 100% 50%/0)","0 0 40px hsl(187 100% 50%/0.3)","0 0 0px hsl(187 100% 50%/0)"] }} transition={{ duration: 2, repeat: Infinity }}>
            <Rocket size={32} className="text-cyan" />
          </motion.div>
          <h1 className="font-display font-extrabold text-3xl md:text-4xl text-gradient mb-4">Application Submitted!</h1>
          <p className="font-body text-text-secondary mb-2">Thank you for applying to Start Hub Ventures.</p>
          <p className="font-body text-text-secondary">We'll review your application and be in touch within <strong className="text-foreground">5 business days</strong>.</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="py-12">
      <div className="container mx-auto px-6 max-w-2xl">
        <motion.div className="text-center mb-10" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display font-extrabold text-3xl md:text-4xl text-gradient mb-2">Apply to SHV</h1>
          <p className="font-body text-text-secondary text-sm">Complete all steps to submit your application.</p>
        </motion.div>
        <div className="mb-10">
          <div className="flex justify-between mb-3">
            {stepTitles.map((t, i) => (
              <button key={t} onClick={() => { if (i < step) setStep(i); }}
                className={`font-mono text-[10px] tracking-wide hidden sm:block transition-colors ${i <= step ? "text-cyan" : "text-text-secondary"} ${i < step ? "cursor-pointer hover:underline" : "cursor-default"}`}>{t}</button>
            ))}
            <span className="sm:hidden font-mono text-xs text-cyan">Step {step + 1} of 5 — {stepTitles[step]}</span>
          </div>
          <div className="h-1 rounded-full bg-surface-high overflow-hidden">
            <motion.div className="h-full bg-gradient-to-r from-cyan to-purple rounded-full" animate={{ width: `${((step + 1) / 5) * 100}%` }} transition={{ duration: 0.4 }} />
          </div>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.3 }}>
            {step === 0 && <Step1 data={data} update={update} errors={errors} />}
            {step === 1 && <Step2 data={data} update={update} errors={errors} />}
            {step === 2 && <Step3 data={data} update={update} errors={errors} />}
            {step === 3 && <Step4 data={data} update={update} errors={errors} />}
            {step === 4 && <Step5 data={data} onEdit={setStep} confirmed={confirmed} setConfirmed={setConfirmed} />}
          </motion.div>
        </AnimatePresence>
        <div className="flex justify-between mt-10">
          {step > 0 ? (
            <button onClick={back} className="flex items-center gap-2 font-body text-sm text-text-secondary hover:text-foreground transition-colors"><ArrowLeft size={14} /> Back</button>
          ) : <div />}
          {step < 4 ? (
            <motion.button onClick={next} className="px-6 py-2.5 rounded-lg bg-cyan text-cyan-foreground font-body font-medium text-sm inline-flex items-center gap-2" whileHover={{ boxShadow: "0 0 25px hsl(187 100% 50% / 0.3)" }} whileTap={{ scale: 0.97 }}>
              Next <ArrowRight size={14} />
            </motion.button>
          ) : (
            <motion.button onClick={submit} disabled={submitting} className="px-8 py-3 rounded-lg bg-cyan text-cyan-foreground font-body font-medium text-sm inline-flex items-center gap-2 disabled:opacity-50" whileHover={{ boxShadow: "0 0 30px hsl(187 100% 50% / 0.4)" }} whileTap={{ scale: 0.97 }}>
              {submitting ? <motion.div className="w-4 h-4 border-2 border-cyan-foreground border-t-transparent rounded-full" animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} /> : <Sparkles size={14} />}
              {submitting ? "Submitting..." : "Submit Application"}
            </motion.button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ApplyPage;
