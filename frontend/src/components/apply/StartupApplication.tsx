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
import { useI18n, useT } from "@/i18n";
import { useOfferings } from "@/services/gateway";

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

const TRACKS = ["gateway", "paid", "portfolio"] as const;
const LANGS = ["en", "ar", "fr"] as const;

const countries = [
  "🇸🇦 Saudi Arabia","🇦🇪 UAE","🇪🇬 Egypt","🇳🇬 Nigeria","🇬🇭 Ghana","🇰🇪 Kenya",
  "🇿🇦 South Africa","🇮🇳 India","🇵🇰 Pakistan","🇸🇬 Singapore","🇯🇵 Japan",
  "🇺🇸 USA","🇬🇧 UK","🇩🇪 Germany","🇫🇷 France","🇧🇷 Brazil","🇨🇦 Canada",
  "🇦🇺 Australia","🇮🇩 Indonesia","🇲🇾 Malaysia","🇹🇷 Turkey","🇯🇴 Jordan",
  "🇧🇭 Bahrain","🇶🇦 Qatar","🇴🇲 Oman","🇰🇼 Kuwait","🇲🇦 Morocco","🇹🇳 Tunisia",
  "🇷🇼 Rwanda","🇪🇹 Ethiopia","🇺🇬 Uganda","🇹🇿 Tanzania","Other",
];

const STEP_KEYS = ["stepCompany", "stepProblem", "stepTeam", "stepTraction", "stepReview"] as const;

interface FormData {
  startupName: string; oneLiner: string; websiteUrl: string; foundedYear: string;
  sector: string; stage: string; hqCountry: string; problemStatement: string;
  solution: string; targetMarket: string; businessModel: string; revenueModel: string;
  founder1Name: string; founder1Role: string; founder1Linkedin: string;
  founder2Name: string; founder2Role: string; founder2Linkedin: string;
  teamSize: number; teamBackground: string; keyAdvisor: string;
  mrrArr: string; numUsers: string; keyMilestone: string;
  offerings: string[]; hearAboutUs: string; anythingElse: string;
  track: string; cohort: string; toolsInUse: string; aiUseCase: string; languagesNeeded: string[];
  contactEmail: string;
}

const emptyForm: FormData = {
  startupName:"",oneLiner:"",websiteUrl:"",foundedYear:"",sector:"",stage:"",hqCountry:"",
  problemStatement:"",solution:"",targetMarket:"",businessModel:"",revenueModel:"",
  founder1Name:"",founder1Role:"",founder1Linkedin:"",
  founder2Name:"",founder2Role:"",founder2Linkedin:"",
  teamSize:5,teamBackground:"",keyAdvisor:"",
  mrrArr:"",numUsers:"",keyMilestone:"",offerings:[],hearAboutUs:"",anythingElse:"",
  track:"",cohort:"",toolsInUse:"",aiUseCase:"",languagesNeeded:[],contactEmail:"",
};

const FieldLabel = ({ children, required }: { children: React.ReactNode; required?: boolean }) => (
  <label className="block font-body text-sm text-foreground mb-1.5">
    {children}{required && <span className="text-destructive ms-0.5">*</span>}
  </label>
);

const TextInput = ({ value, onChange, placeholder, maxLength, error, dir }: { value: string; onChange: (v: string) => void; placeholder?: string; maxLength?: number; error?: string; dir?: "ltr" | "rtl" }) => (
  <div>
    <input dir={dir} value={value} onChange={(e) => onChange(e.target.value.slice(0, maxLength))} placeholder={placeholder}
      className={`w-full glass rounded-lg px-4 py-2.5 font-body text-sm text-foreground placeholder:text-text-secondary focus:outline-none focus:ring-1 focus:ring-cyan transition-all ${error ? "ring-1 ring-destructive" : ""}`} />
    <div className="flex justify-between mt-1">
      {error && <span className="font-body text-xs text-destructive">{error}</span>}
      {maxLength && <span className="font-mono text-[10px] text-text-secondary ms-auto">{value.length}/{maxLength}</span>}
    </div>
  </div>
);

const TextArea = ({ value, onChange, placeholder, maxLength, error, rows = 4 }: { value: string; onChange: (v: string) => void; placeholder?: string; maxLength?: number; error?: string; rows?: number }) => (
  <div>
    <textarea value={value} onChange={(e) => onChange(e.target.value.slice(0, maxLength))} placeholder={placeholder} rows={rows}
      className={`w-full glass rounded-lg px-4 py-2.5 font-body text-sm text-foreground placeholder:text-text-secondary focus:outline-none focus:ring-1 focus:ring-cyan transition-all resize-none ${error ? "ring-1 ring-destructive" : ""}`} />
    <div className="flex justify-between mt-1">
      {error && <span className="font-body text-xs text-destructive">{error}</span>}
      {maxLength && <span className="font-mono text-[10px] text-text-secondary ms-auto">{value.length}/{maxLength}</span>}
    </div>
  </div>
);

const SelectDropdown = ({ value, onChange, options, placeholder, error, labels }: { value: string; onChange: (v: string) => void; options: string[]; placeholder?: string; error?: string; labels?: Record<string, string> }) => {
  const t = useT();
  return (
  <div>
    <div className="relative">
      <select value={value} onChange={(e) => onChange(e.target.value)}
        className={`w-full glass rounded-lg px-4 py-2.5 font-body text-sm text-foreground appearance-none focus:outline-none focus:ring-1 focus:ring-cyan transition-all bg-transparent ${!value ? "text-text-secondary" : ""} ${error ? "ring-1 ring-destructive" : ""}`}>
        <option value="" className="bg-surface text-text-secondary">{placeholder || t("apply.s.select")}</option>
        {options.map((o) => <option key={o} value={o} className="bg-surface text-foreground">{labels?.[o] ?? o}</option>)}
      </select>
      <ChevronDown size={14} className="absolute end-3 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none" />
    </div>
    {error && <span className="font-body text-xs text-destructive mt-1 block">{error}</span>}
  </div>
  );
};

const SearchableDropdown = ({ value, onChange, options, placeholder, error }: { value: string; onChange: (v: string) => void; options: string[]; placeholder?: string; error?: string }) => {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const filtered = options.filter((o) => o.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen(!open)}
        className={`w-full glass rounded-lg px-4 py-2.5 font-body text-sm text-start flex items-center justify-between focus:outline-none focus:ring-1 focus:ring-cyan transition-all ${value ? "text-foreground" : "text-text-secondary"} ${error ? "ring-1 ring-destructive" : ""}`}>
        {value || placeholder || t("apply.s.select")}<ChevronDown size={14} className="text-text-secondary" />
      </button>
      {error && <span className="font-body text-xs text-destructive mt-1 block">{error}</span>}
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
            className="absolute z-50 top-full mt-1 w-full glass rounded-lg border border-cyan/10 max-h-56 overflow-hidden">
            <div className="p-2 border-b border-cyan/10">
              <div className="flex items-center gap-2 glass rounded-md px-3 py-1.5">
                <Search size={12} className="text-text-secondary" />
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("apply.s.search")}
                  className="bg-transparent font-body text-xs text-foreground placeholder:text-text-secondary focus:outline-none w-full" autoFocus />
              </div>
            </div>
            <div className="overflow-y-auto max-h-44">
              {filtered.map((o) => (
                <button key={o} type="button" onClick={() => { onChange(o); setOpen(false); setQuery(""); }}
                  className={`w-full text-start px-4 py-2 font-body text-sm hover:bg-cyan/5 transition-colors ${value === o ? "text-cyan" : "text-foreground"}`}>{o}</button>
              ))}
              {filtered.length === 0 && <p className="px-4 py-3 font-body text-xs text-text-secondary">{t("apply.s.noResults")}</p>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const Step1 = ({ data, update, errors }: { data: FormData; update: (k: keyof FormData, v: unknown) => void; errors: Record<string, string> }) => {
  const t = useT();
  return (
  <div className="space-y-5">
    <div><FieldLabel required>{t("apply.s.startupName")}</FieldLabel><TextInput value={data.startupName} onChange={(v) => update("startupName", v)} placeholder={t("apply.s.phStartupName")} error={errors.startupName} /></div>
    <div><FieldLabel required>{t("apply.s.oneLiner")}</FieldLabel><TextInput value={data.oneLiner} onChange={(v) => update("oneLiner", v)} placeholder={t("apply.s.phOneLiner")} maxLength={150} error={errors.oneLiner} /></div>
    <div><FieldLabel>{t("apply.s.websiteUrl")}</FieldLabel><TextInput value={data.websiteUrl} onChange={(v) => update("websiteUrl", v)} placeholder="https://..." /></div>
    <div className="grid sm:grid-cols-2 gap-5">
      <div><FieldLabel>{t("apply.s.foundedYear")}</FieldLabel><SelectDropdown value={data.foundedYear} onChange={(v) => update("foundedYear", v)} options={Array.from({ length: 10 }, (_, i) => String(2025 - i))} placeholder={t("apply.s.phYear")} /></div>
      <div><FieldLabel required>{t("apply.s.stage")}</FieldLabel><SelectDropdown value={data.stage} onChange={(v) => update("stage", v)} options={stageOptions} placeholder={t("apply.s.phStage")} error={errors.stage} /></div>
    </div>
    <div>
      <FieldLabel required>{t("apply.s.sector")}</FieldLabel>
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
    <div><FieldLabel required>{t("apply.s.hqCountry")}</FieldLabel><SearchableDropdown value={data.hqCountry} onChange={(v) => update("hqCountry", v)} options={countries} placeholder={t("apply.s.phCountry")} error={errors.hqCountry} /></div>
  </div>
  );
};

const Step2 = ({ data, update, errors }: { data: FormData; update: (k: keyof FormData, v: unknown) => void; errors: Record<string, string> }) => {
  const t = useT();
  return (
  <div className="space-y-5">
    <div><FieldLabel required>{t("apply.s.problem")}</FieldLabel><TextArea value={data.problemStatement} onChange={(v) => update("problemStatement", v)} placeholder={t("apply.s.phProblem")} maxLength={500} error={errors.problemStatement} /></div>
    <div><FieldLabel required>{t("apply.s.solution")}</FieldLabel><TextArea value={data.solution} onChange={(v) => update("solution", v)} placeholder={t("apply.s.phSolution")} maxLength={500} error={errors.solution} /></div>
    <div><FieldLabel>{t("apply.s.targetMarket")}</FieldLabel><TextInput value={data.targetMarket} onChange={(v) => update("targetMarket", v)} placeholder={t("apply.s.phMarket")} /></div>
    <div className="grid sm:grid-cols-2 gap-5">
      <div><FieldLabel required>{t("apply.s.businessModel")}</FieldLabel><SelectDropdown value={data.businessModel} onChange={(v) => update("businessModel", v)} options={businessModels} placeholder={t("apply.s.phModel")} error={errors.businessModel} /></div>
      <div><FieldLabel>{t("apply.s.revenueModel")}</FieldLabel><TextInput value={data.revenueModel} onChange={(v) => update("revenueModel", v)} placeholder={t("apply.s.phRevenue")} /></div>
    </div>
  </div>
  );
};

const Step3 = ({ data, update, errors }: { data: FormData; update: (k: keyof FormData, v: unknown) => void; errors: Record<string, string> }) => {
  const t = useT();
  const { user } = useAuth();
  return (
  <div className="space-y-5">
    <div className="glass rounded-xl p-5 space-y-4">
      <h4 className="font-display font-semibold text-sm text-foreground">{t("apply.s.founder1")} <span className="text-destructive">*</span></h4>
      <TextInput value={data.founder1Name} onChange={(v) => update("founder1Name", v)} placeholder={t("apply.s.phFullName")} error={errors.founder1Name} />
      <TextInput value={data.founder1Role} onChange={(v) => update("founder1Role", v)} placeholder={t("apply.s.phRoleCeo")} error={errors.founder1Role} />
      <TextInput value={data.founder1Linkedin} onChange={(v) => update("founder1Linkedin", v)} placeholder={t("apply.s.phLinkedin")} />
    </div>
    <div className="glass rounded-xl p-5 space-y-4">
      <h4 className="font-display font-semibold text-sm text-text-secondary">{t("apply.s.founder2")} <span className="text-text-secondary text-xs">{t("apply.s.optional")}</span></h4>
      <TextInput value={data.founder2Name} onChange={(v) => update("founder2Name", v)} placeholder={t("apply.s.phFullName")} />
      <TextInput value={data.founder2Role} onChange={(v) => update("founder2Role", v)} placeholder={t("apply.s.role")} />
      <TextInput value={data.founder2Linkedin} onChange={(v) => update("founder2Linkedin", v)} placeholder={t("apply.s.phLinkedin")} />
    </div>
    {!user && (
      <div>
        <FieldLabel required>{t("apply.s.contactEmail")}</FieldLabel>
        <TextInput value={data.contactEmail} onChange={(v) => update("contactEmail", v)} placeholder="name@company.com" error={errors.contactEmail} dir="ltr" />
      </div>
    )}
    <div>
      <FieldLabel>{t("apply.s.teamSize")}</FieldLabel>
      <div className="flex items-center gap-4">
        <input type="range" min={1} max={50} value={data.teamSize} onChange={(e) => update("teamSize", Number(e.target.value))} className="flex-1 accent-cyan" />
        <span className="font-mono text-sm text-cyan w-12 text-end">{data.teamSize}{data.teamSize >= 50 ? "+" : ""}</span>
      </div>
    </div>
    <div><FieldLabel>{t("apply.s.teamBackground")}</FieldLabel><TextArea value={data.teamBackground} onChange={(v) => update("teamBackground", v)} placeholder={t("apply.s.phTeamBg")} maxLength={500} rows={3} /></div>
    <div><FieldLabel>{t("apply.s.keyAdvisor")}</FieldLabel><TextInput value={data.keyAdvisor} onChange={(v) => update("keyAdvisor", v)} placeholder={t("apply.s.phAdvisor")} /></div>
  </div>
  );
};

const Step4 = ({ data, update, errors }: { data: FormData; update: (k: keyof FormData, v: unknown) => void; errors: Record<string, string> }) => {
  const { t, tOr } = useI18n();
  const { data: offerings = [] } = useOfferings();
  const toggleOffering = (id: string) => {
    const current = data.offerings;
    update("offerings", current.includes(id) ? current.filter((x) => x !== id) : [...current, id]);
  };
  const toggleLanguage = (id: string) => {
    const current = data.languagesNeeded;
    update("languagesNeeded", current.includes(id) ? current.filter((x) => x !== id) : [...current, id]);
  };
  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-2 gap-5">
        <div><FieldLabel>{t("apply.s.mrr")}</FieldLabel><SelectDropdown value={data.mrrArr} onChange={(v) => update("mrrArr", v)} options={mrrRanges} placeholder={t("apply.s.phRange")} /></div>
        <div><FieldLabel>{t("apply.s.numUsers")}</FieldLabel><TextInput value={data.numUsers} onChange={(v) => update("numUsers", v)} placeholder={t("apply.s.phUsers")} /></div>
      </div>
      <div><FieldLabel>{t("apply.s.milestone")}</FieldLabel><TextInput value={data.keyMilestone} onChange={(v) => update("keyMilestone", v)} placeholder={t("apply.s.phMilestone")} /></div>
      <div>
        <FieldLabel required>{t("apply.s.offerings")}</FieldLabel>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="group" aria-label={t("apply.s.offerings")}>
          {offerings.map((o) => {
            const active = data.offerings.includes(o.id);
            return (
              <button key={o.id} type="button" aria-pressed={active} onClick={() => toggleOffering(o.id)}
                className={`glass rounded-lg px-4 py-3 flex items-center gap-2 font-body text-xs text-start transition-all ${active ? "border-glow text-cyan" : "text-text-secondary hover:text-foreground"}`}>
                {active && <Check size={12} className="text-cyan shrink-0" />}
                {tOr(`apply.offering.${o.id}`, o.label)}
              </button>
            );
          })}
        </div>
        {errors.offerings && <span className="font-body text-xs text-destructive mt-1 block">{errors.offerings}</span>}
      </div>
      <div className="grid sm:grid-cols-2 gap-5">
        <div>
          <FieldLabel>{t("apply.s.track")}</FieldLabel>
          <SelectDropdown value={data.track} onChange={(v) => update("track", v)} options={TRACKS.map((k) => k)} labels={Object.fromEntries(TRACKS.map((k) => [k, t(`apply.track.${k}`)]))} placeholder={t("apply.s.phTrack")} />
        </div>
      </div>
      {data.cohort && <p className="font-body text-sm text-text-secondary">{t("apply.s.applyingTo", { cohort: data.cohort })}</p>}
      <div><FieldLabel>{t("apply.s.tools")}</FieldLabel><TextInput value={data.toolsInUse} onChange={(v) => update("toolsInUse", v)} placeholder={t("apply.s.phTools")} /></div>
      <div><FieldLabel>{t("apply.s.aiUseCase")}</FieldLabel><TextArea value={data.aiUseCase} onChange={(v) => update("aiUseCase", v)} placeholder={t("apply.s.phAiUseCase")} maxLength={500} rows={3} /></div>
      <div>
        <FieldLabel>{t("apply.s.languages")}</FieldLabel>
        <div className="flex flex-wrap gap-3" role="group" aria-label={t("apply.s.languages")}>
          {LANGS.map((l) => {
            const active = data.languagesNeeded.includes(l);
            return (
              <button key={l} type="button" aria-pressed={active} onClick={() => toggleLanguage(l)}
                className={`glass rounded-lg px-4 py-2.5 font-body text-xs transition-all ${active ? "border-glow text-cyan" : "text-text-secondary hover:text-foreground"}`}>
                {t(`apply.lang.${l}`)}
              </button>
            );
          })}
        </div>
      </div>
      <div><FieldLabel>{t("apply.s.hear")}</FieldLabel><TextInput value={data.hearAboutUs} onChange={(v) => update("hearAboutUs", v)} placeholder={t("apply.s.phHear")} /></div>
      <div><FieldLabel>{t("apply.s.anythingElse")}</FieldLabel><TextArea value={data.anythingElse} onChange={(v) => update("anythingElse", v)} placeholder={t("apply.s.phElse")} maxLength={500} rows={3} /></div>
    </div>
  );
};

const ReviewField = ({ label, value }: { label: string; value: string | undefined }) => {
  if (!value) return null;
  return (
    <div className="flex justify-between py-2 border-b border-cyan/5 last:border-0">
      <span className="font-body text-xs text-text-secondary">{label}</span>
      <span className="font-body text-sm text-foreground text-end max-w-[60%]">{value}</span>
    </div>
  );
};

const Step5 = ({ data, onEdit, confirmed, setConfirmed }: { data: FormData; onEdit: (step: number) => void; confirmed: boolean; setConfirmed: (v: boolean) => void }) => {
  const t = useT();
  return (
  <div className="space-y-6">
    {[
      { title: t("apply.s.stepCompany"), step: 0, fields: [{ l: t("apply.s.startupName"), v: data.startupName },{ l: t("apply.s.oneLiner"), v: data.oneLiner },{ l: t("apply.s.websiteUrl"), v: data.websiteUrl },{ l: t("apply.s.foundedYear"), v: data.foundedYear },{ l: t("apply.s.sector"), v: data.sector },{ l: t("apply.s.stage"), v: data.stage },{ l: t("apply.s.hqCountry"), v: data.hqCountry }] },
      { title: t("apply.s.stepProblem"), step: 1, fields: [{ l: t("apply.s.problem"), v: data.problemStatement },{ l: t("apply.s.solution"), v: data.solution },{ l: t("apply.s.targetMarket"), v: data.targetMarket },{ l: t("apply.s.businessModel"), v: data.businessModel },{ l: t("apply.s.revenueModel"), v: data.revenueModel }] },
      { title: t("apply.s.stepTeam"), step: 2, fields: [{ l: t("apply.s.founder1"), v: data.founder1Name ? `${data.founder1Name} — ${data.founder1Role}` : "" },{ l: t("apply.s.founder2"), v: data.founder2Name ? `${data.founder2Name} — ${data.founder2Role}` : "" },{ l: t("apply.s.teamSize"), v: String(data.teamSize) },{ l: t("apply.s.keyAdvisor"), v: data.keyAdvisor }] },
      { title: t("apply.s.stepTraction"), step: 3, fields: [{ l: t("apply.s.mrr"), v: data.mrrArr },{ l: t("apply.s.numUsers"), v: data.numUsers },{ l: t("apply.s.milestone"), v: data.keyMilestone },{ l: t("apply.s.offerings"), v: data.offerings.join(", ") },{ l: t("apply.s.hear"), v: data.hearAboutUs }] },
    ].map((section) => (
      <div key={section.title} className="glass rounded-xl p-5">
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-display font-semibold text-sm text-foreground">{section.title}</h4>
          <button type="button" onClick={() => onEdit(section.step)} className="font-mono text-[10px] text-cyan hover:underline">{t("apply.s.edit")}</button>
        </div>
        {section.fields.map((f) => <ReviewField key={f.l} label={f.l} value={f.v} />)}
      </div>
    ))}
    <label className="flex items-start gap-3 cursor-pointer glass rounded-xl p-4">
      <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} className="mt-0.5 accent-cyan" />
      <span className="font-body text-sm text-text-secondary">{t("apply.s.confirmText")}</span>
    </label>
  </div>
  );
};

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

const StartupApplication = ({ initialCohort = "", initialTrack = "" }: { initialCohort?: string; initialTrack?: string }) => {
  const t = useT();
  const [step, setStep] = useState(0);
  const { user } = useAuth();
  const { lang } = useI18n();
  const { data: offeringCatalog = [] } = useOfferings();
  const [data, setData] = useState<FormData>({ ...emptyForm, cohort: initialCohort, track: initialTrack });
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      // Merge over defaults so drafts saved before the new fields existed still load.
      if (saved) setData({ ...emptyForm, ...JSON.parse(saved), ...(initialCohort ? { cohort: initialCohort } : {}), ...(initialTrack ? { track: initialTrack } : {}) });
    } catch { /* a broken draft is ignored */ }
  }, []);

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }, [data]);

  const update = useCallback((key: keyof FormData, value: unknown) => {
    setData((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => { const next = { ...prev }; delete next[key]; return next; });
  }, []);

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (step === 0) { if (!data.startupName.trim()) e.startupName = t("apply.s.required"); if (!data.oneLiner.trim()) e.oneLiner = t("apply.s.required"); if (!data.sector) e.sector = t("apply.s.errSector"); if (!data.stage) e.stage = t("apply.s.errStage"); if (!data.hqCountry) e.hqCountry = t("apply.s.errCountry"); }
    if (step === 1) { if (!data.problemStatement.trim()) e.problemStatement = t("apply.s.required"); if (!data.solution.trim()) e.solution = t("apply.s.required"); if (!data.businessModel) e.businessModel = t("apply.s.required"); }
    if (step === 2) {
      if (!data.founder1Name.trim()) e.founder1Name = t("apply.s.required");
      if (!data.founder1Role.trim()) e.founder1Role = t("apply.s.required");
      if (!user && !/^\S+@\S+\.\S+$/.test(data.contactEmail.trim())) e.contactEmail = t("apply.s.errEmail");
    }
    if (step === 3) { if (offeringCatalog.length > 0 && data.offerings.length === 0) e.offerings = t("apply.s.errAtLeastOne"); }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => { if (validate()) setStep((s) => Math.min(s + 1, 4)); };
  const back = () => setStep((s) => Math.max(s - 1, 0));

  const submit = async () => {
    if (!confirmed) { toast({ title: t("apply.s.confirmTitle"), description: t("apply.s.confirmBody"), variant: "destructive" }); return; }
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
        offerings: data.offerings,
        track: data.track || undefined,
        cohort: data.cohort || undefined,
        tools_in_use: data.toolsInUse.split(",").map((x) => x.trim()).filter(Boolean),
        ai_use_case: data.aiUseCase.trim() || undefined,
        languages_needed: data.languagesNeeded,
        contact_email: user ? undefined : data.contactEmail.trim(),
        language: lang,
        hp: honeypot,
        hear_about_us: data.hearAboutUs.trim() || undefined,
        anything_else: data.anythingElse.trim() || undefined,
      });
      localStorage.removeItem(STORAGE_KEY);
      setSubmitted(true); setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 3000);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || t("apply.s.failBody");
      toast({ title: t("apply.s.failTitle"), description: msg, variant: "destructive" });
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
          <h2 className="font-display font-extrabold text-3xl md:text-4xl text-gradient mb-4">{t("apply.s.doneTitle")}</h2>
          <p className="font-body text-text-secondary mb-2">{t("apply.s.doneThanks")}</p>
          <p className="font-body text-text-secondary">{t("apply.s.doneBody")}</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="py-12">
      <div className="container mx-auto px-6 max-w-2xl">
        <motion.div className="text-center mb-10" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h2 className="font-display font-extrabold text-3xl md:text-4xl text-gradient mb-2">{t("apply.s.title")}</h2>
          <p className="font-body text-text-secondary text-sm">{t("apply.s.intro")}</p>
        </motion.div>
        <div className="mb-10">
          <div className="flex justify-between mb-3">
            {STEP_KEYS.map((k, i) => (
              <button key={k} type="button" disabled={i >= step} onClick={() => { if (i < step) setStep(i); }}
                className={`font-mono text-[10px] tracking-wide hidden sm:block transition-colors ${i <= step ? "text-cyan" : "text-text-secondary"} ${i < step ? "cursor-pointer hover:underline" : "cursor-default"}`}>{t(`apply.s.${k}`)}</button>
            ))}
            <span className="sm:hidden font-mono text-xs text-cyan">{t("apply.s.stepOf", { n: step + 1, name: t(`apply.s.${STEP_KEYS[step]}`) })}</span>
          </div>
          <div className="h-1 rounded-full bg-surface-high overflow-hidden">
            <motion.div className="h-full bg-gradient-to-r from-cyan to-purple rounded-full" animate={{ width: `${((step + 1) / 5) * 100}%` }} transition={{ duration: 0.4 }} />
          </div>
        </div>
        {/* Honeypot: invisible to people and screen readers. Bots fill it and the server drops the application. */}
        <div aria-hidden="true" className="absolute -start-[9999px] h-0 w-0 overflow-hidden">
          <label htmlFor="startup-hp">Leave this field empty</label>
          <input id="startup-hp" type="text" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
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
            <button onClick={back} className="flex items-center gap-2 font-body text-sm text-text-secondary hover:text-foreground transition-colors"><ArrowLeft size={14} className="rtl:-scale-x-100" /> {t("apply.s.back")}</button>
          ) : <div />}
          {step < 4 ? (
            <motion.button onClick={next} className="px-6 py-2.5 rounded-lg bg-cyan text-cyan-foreground font-body font-medium text-sm inline-flex items-center gap-2" whileHover={{ boxShadow: "0 0 25px hsl(187 100% 50% / 0.3)" }} whileTap={{ scale: 0.97 }}>
              {t("apply.s.next")} <ArrowRight size={14} className="rtl:-scale-x-100" />
            </motion.button>
          ) : (
            <motion.button onClick={submit} disabled={submitting} className="px-8 py-3 rounded-lg bg-cyan text-cyan-foreground font-body font-medium text-sm inline-flex items-center gap-2 disabled:opacity-50" whileHover={{ boxShadow: "0 0 30px hsl(187 100% 50% / 0.4)" }} whileTap={{ scale: 0.97 }}>
              {submitting ? <motion.div className="w-4 h-4 border-2 border-cyan-foreground border-t-transparent rounded-full" animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} /> : <Sparkles size={14} />}
              {submitting ? t("apply.s.submitting") : t("apply.s.submit")}
            </motion.button>
          )}
        </div>
      </div>
    </div>
  );
};

export default StartupApplication;
