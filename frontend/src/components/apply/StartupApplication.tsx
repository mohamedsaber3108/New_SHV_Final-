import { useState, useEffect, useCallback, useId, useRef } from "react";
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
import { Link } from "react-router-dom";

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

/** Option values stay English (the API stores them); the visible label is translated when a key exists. */
const optionLabels = (tOr: (k: string, f: string) => string, group: string, values: string[]) =>
  Object.fromEntries(values.map((v) => [v, tOr(`apply.opt.${group}.${v.replace(/[^A-Za-z0-9]/g, "_")}`, v)]));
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

const FieldLabel = ({ children, required, htmlFor, id }: { children: React.ReactNode; required?: boolean; htmlFor?: string; id?: string }) => (
  <label htmlFor={htmlFor} id={id} className="block font-body text-sm text-foreground mb-1.5">
    {children}{required && <span className="text-destructive ms-0.5" aria-hidden="true">*</span>}
  </label>
);

interface FieldProps { label?: string; required?: boolean; hideLabel?: boolean; error?: string }

const inputBase = "w-full glass rounded-lg px-4 py-2.5 font-body text-sm text-foreground placeholder:text-text-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-all";

/** Label, control and error message, linked for screen readers (htmlFor, aria-invalid, aria-describedby). */
const useField = ({ error }: FieldProps) => {
  const id = useId();
  return { id, errId: `${id}-err`, a11y: { id, "aria-invalid": error ? true : undefined, "aria-describedby": error ? `${id}-err` : undefined } };
};

const FieldError = ({ id, error }: { id: string; error?: string }) =>
  error ? <span id={id} role="alert" className="font-body text-xs text-destructive">{error}</span> : null;

const LabelFor = ({ f, label, required, hideLabel }: FieldProps & { f: string }) =>
  label ? (hideLabel ? <label htmlFor={f} className="sr-only">{label}</label> : <FieldLabel htmlFor={f} required={required}>{label}</FieldLabel>) : null;

const TextInput = ({ value, onChange, placeholder, maxLength, error, dir, label, required, hideLabel, type = "text", autoComplete }: FieldProps & { value: string; onChange: (v: string) => void; placeholder?: string; maxLength?: number; dir?: "ltr" | "rtl"; type?: string; autoComplete?: string }) => {
  const { id, errId, a11y } = useField({ error });
  return (
  <div>
    <LabelFor f={id} label={label} required={required} hideLabel={hideLabel} />
    <input {...a11y} type={type} autoComplete={autoComplete} required={required} dir={dir} value={value} onChange={(e) => onChange(maxLength ? e.target.value.slice(0, maxLength) : e.target.value)} placeholder={placeholder}
      className={`${inputBase} ${error ? "ring-1 ring-destructive" : ""}`} />
    <div className="flex justify-between mt-1">
      <FieldError id={errId} error={error} />
      {maxLength && <span className="font-mono text-[10px] text-text-secondary ms-auto" aria-hidden="true">{value.length}/{maxLength}</span>}
    </div>
  </div>
  );
};

const TextArea = ({ value, onChange, placeholder, maxLength, error, rows = 4, label, required, hideLabel }: FieldProps & { value: string; onChange: (v: string) => void; placeholder?: string; maxLength?: number; rows?: number }) => {
  const { id, errId, a11y } = useField({ error });
  return (
  <div>
    <LabelFor f={id} label={label} required={required} hideLabel={hideLabel} />
    <textarea {...a11y} required={required} value={value} onChange={(e) => onChange(maxLength ? e.target.value.slice(0, maxLength) : e.target.value)} placeholder={placeholder} rows={rows}
      className={`${inputBase} resize-y min-h-[6rem] ${error ? "ring-1 ring-destructive" : ""}`} />
    <div className="flex justify-between mt-1">
      <FieldError id={errId} error={error} />
      {maxLength && <span className="font-mono text-[10px] text-text-secondary ms-auto" aria-hidden="true">{value.length}/{maxLength}</span>}
    </div>
  </div>
  );
};

const SelectDropdown = ({ value, onChange, options, placeholder, error, labels, label, required, hideLabel }: FieldProps & { value: string; onChange: (v: string) => void; options: string[]; placeholder?: string; labels?: Record<string, string> }) => {
  const t = useT();
  const { id, errId, a11y } = useField({ error });
  return (
  <div>
    <LabelFor f={id} label={label} required={required} hideLabel={hideLabel} />
    <div className="relative">
      <select {...a11y} required={required} value={value} onChange={(e) => onChange(e.target.value)}
        className={`${inputBase} appearance-none bg-transparent pe-10 ${!value ? "text-text-secondary" : ""} ${error ? "ring-1 ring-destructive" : ""}`}>
        <option value="" className="bg-surface text-text-secondary">{placeholder || t("apply.s.select")}</option>
        {options.map((o) => <option key={o} value={o} className="bg-surface text-foreground">{labels?.[o] ?? o}</option>)}
      </select>
      <ChevronDown size={14} aria-hidden="true" className="absolute end-3 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none" />
    </div>
    <div className="mt-1"><FieldError id={errId} error={error} /></div>
  </div>
  );
};

const SearchableDropdown = ({ value, onChange, options, placeholder, error, label, required }: FieldProps & { value: string; onChange: (v: string) => void; options: string[]; placeholder?: string }) => {
  const t = useT();
  const { id, errId } = useField({ error });
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const filtered = options.filter((o) => o.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="relative" onKeyDown={(e) => { if (e.key === "Escape" && open) { e.stopPropagation(); setOpen(false); } }}>
      {label && <FieldLabel id={`${id}-label`} required={required}>{label}</FieldLabel>}
      <button type="button" id={id} onClick={() => setOpen(!open)} aria-haspopup="listbox" aria-expanded={open}
        aria-labelledby={label ? `${id}-label ${id}` : undefined} aria-invalid={error ? true : undefined} aria-describedby={error ? errId : undefined}
        className={`w-full glass rounded-lg px-4 py-2.5 font-body text-sm text-start flex items-center justify-between focus:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-all ${value ? "text-foreground" : "text-text-secondary"} ${error ? "ring-1 ring-destructive" : ""}`}>
        {value || placeholder || t("apply.s.select")}<ChevronDown size={14} aria-hidden="true" className={`text-text-secondary transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      <div className="mt-1"><FieldError id={errId} error={error} /></div>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
            className="absolute z-50 top-full mt-1 w-full glass rounded-lg border border-cyan/10 max-h-56 overflow-hidden">
            <div className="p-2 border-b border-cyan/10">
              <div className="flex items-center gap-2 glass rounded-md px-3 py-1.5">
                <Search size={12} className="text-text-secondary" />
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("apply.s.search")} aria-label={t("apply.s.search")}
                  className="bg-transparent font-body text-xs text-foreground placeholder:text-text-secondary focus:outline-none w-full" autoFocus />
              </div>
            </div>
            <div className="overflow-y-auto max-h-44" role="listbox" aria-label={label}>
              {filtered.map((o) => (
                <button key={o} type="button" role="option" aria-selected={value === o} onClick={() => { onChange(o); setOpen(false); setQuery(""); }}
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
  const { t, tOr } = useI18n();
  return (
  <div className="space-y-5">
    <div><TextInput label={t("apply.s.startupName")} required value={data.startupName} onChange={(v) => update("startupName", v)} placeholder={t("apply.s.phStartupName")} error={errors.startupName} /></div>
    <div><TextInput label={t("apply.s.oneLiner")} required value={data.oneLiner} onChange={(v) => update("oneLiner", v)} placeholder={t("apply.s.phOneLiner")} maxLength={150} error={errors.oneLiner} /></div>
    <div><TextInput label={t("apply.s.websiteUrl")} value={data.websiteUrl} onChange={(v) => update("websiteUrl", v)} placeholder="https://..." type="url" dir="ltr" /></div>
    <div className="grid sm:grid-cols-2 gap-5">
      <div><SelectDropdown label={t("apply.s.foundedYear")} value={data.foundedYear} onChange={(v) => update("foundedYear", v)} options={Array.from({ length: 10 }, (_, i) => String(2025 - i))} placeholder={t("apply.s.phYear")} /></div>
      <div><SelectDropdown label={t("apply.s.stage")} required value={data.stage} onChange={(v) => update("stage", v)} options={stageOptions} labels={optionLabels(tOr, "stage", stageOptions)} placeholder={t("apply.s.phStage")} error={errors.stage} /></div>
    </div>
    <div>
      <FieldLabel id="startup-sector-label" required>{t("apply.s.sector")}</FieldLabel>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" role="group" aria-labelledby="startup-sector-label" aria-describedby={errors.sector ? "startup-sector-err" : undefined}>
        {sectorOptions.map((s) => {
          const active = data.sector === s.value;
          return (
            <button key={s.value} type="button" aria-pressed={active} onClick={() => update("sector", s.value)}
              className={`glass rounded-lg px-3 py-2.5 flex items-center gap-2 font-body text-xs transition-all ${active ? "border-glow text-cyan" : "text-text-secondary hover:text-foreground"}`}>
              <s.icon size={14} aria-hidden="true" />{tOr(`apply.sector.${s.value}`, s.value)}
            </button>
          );
        })}
      </div>
      {errors.sector && <span id="startup-sector-err" role="alert" className="font-body text-xs text-destructive mt-1 block">{errors.sector}</span>}
    </div>
    <div><SearchableDropdown label={t("apply.s.hqCountry")} required value={data.hqCountry} onChange={(v) => update("hqCountry", v)} options={countries} placeholder={t("apply.s.phCountry")} error={errors.hqCountry} /></div>
  </div>
  );
};

const Step2 = ({ data, update, errors }: { data: FormData; update: (k: keyof FormData, v: unknown) => void; errors: Record<string, string> }) => {
  const { t, tOr } = useI18n();
  return (
  <div className="space-y-5">
    <div><TextArea label={t("apply.s.problem")} required value={data.problemStatement} onChange={(v) => update("problemStatement", v)} placeholder={t("apply.s.phProblem")} maxLength={500} error={errors.problemStatement} /></div>
    <div><TextArea label={t("apply.s.solution")} required value={data.solution} onChange={(v) => update("solution", v)} placeholder={t("apply.s.phSolution")} maxLength={500} error={errors.solution} /></div>
    <div><TextInput label={t("apply.s.targetMarket")} value={data.targetMarket} onChange={(v) => update("targetMarket", v)} placeholder={t("apply.s.phMarket")} /></div>
    <div className="grid sm:grid-cols-2 gap-5">
      <div><SelectDropdown label={t("apply.s.businessModel")} required value={data.businessModel} onChange={(v) => update("businessModel", v)} options={businessModels} labels={optionLabels(tOr, "model", businessModels)} placeholder={t("apply.s.phModel")} error={errors.businessModel} /></div>
      <div><TextInput label={t("apply.s.revenueModel")} value={data.revenueModel} onChange={(v) => update("revenueModel", v)} placeholder={t("apply.s.phRevenue")} /></div>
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
      <TextInput label={`${t("apply.s.founder1")} · ${t("apply.s.phFullName")}`} hideLabel required value={data.founder1Name} onChange={(v) => update("founder1Name", v)} placeholder={t("apply.s.phFullName")} error={errors.founder1Name} />
      <TextInput label={`${t("apply.s.founder1")} · ${t("apply.s.role")}`} hideLabel required value={data.founder1Role} onChange={(v) => update("founder1Role", v)} placeholder={t("apply.s.phRoleCeo")} error={errors.founder1Role} />
      <TextInput label={`${t("apply.s.founder1")} · LinkedIn`} hideLabel type="url" dir="ltr" value={data.founder1Linkedin} onChange={(v) => update("founder1Linkedin", v)} placeholder={t("apply.s.phLinkedin")} />
    </div>
    <div className="glass rounded-xl p-5 space-y-4">
      <h4 className="font-display font-semibold text-sm text-text-secondary">{t("apply.s.founder2")} <span className="text-text-secondary text-xs">{t("apply.s.optional")}</span></h4>
      <TextInput label={`${t("apply.s.founder2")} · ${t("apply.s.phFullName")}`} hideLabel value={data.founder2Name} onChange={(v) => update("founder2Name", v)} placeholder={t("apply.s.phFullName")} />
      <TextInput label={`${t("apply.s.founder2")} · ${t("apply.s.role")}`} hideLabel value={data.founder2Role} onChange={(v) => update("founder2Role", v)} placeholder={t("apply.s.role")} />
      <TextInput label={`${t("apply.s.founder2")} · LinkedIn`} hideLabel type="url" dir="ltr" value={data.founder2Linkedin} onChange={(v) => update("founder2Linkedin", v)} placeholder={t("apply.s.phLinkedin")} />
    </div>
    {!user && (
      <div>
        <TextInput label={t("apply.s.contactEmail")} required value={data.contactEmail} onChange={(v) => update("contactEmail", v)} placeholder="name@company.com" error={errors.contactEmail} dir="ltr" type="email" autoComplete="email" />
      </div>
    )}
    <div>
      <FieldLabel htmlFor="startup-team-size">{t("apply.s.teamSize")}</FieldLabel>
      <div className="flex items-center gap-4">
        <input id="startup-team-size" type="range" min={1} max={50} value={data.teamSize} onChange={(e) => update("teamSize", Number(e.target.value))} className="flex-1 accent-primary" aria-valuetext={`${data.teamSize}${data.teamSize >= 50 ? "+" : ""}`} />
        <span className="font-mono text-sm text-cyan w-12 text-end">{data.teamSize}{data.teamSize >= 50 ? "+" : ""}</span>
      </div>
    </div>
    <div><TextArea label={t("apply.s.teamBackground")} value={data.teamBackground} onChange={(v) => update("teamBackground", v)} placeholder={t("apply.s.phTeamBg")} maxLength={500} rows={3} /></div>
    <div><TextInput label={t("apply.s.keyAdvisor")} value={data.keyAdvisor} onChange={(v) => update("keyAdvisor", v)} placeholder={t("apply.s.phAdvisor")} /></div>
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
        <div><SelectDropdown label={t("apply.s.mrr")} value={data.mrrArr} onChange={(v) => update("mrrArr", v)} options={mrrRanges} labels={optionLabels(tOr, "mrr", mrrRanges)} placeholder={t("apply.s.phRange")} /></div>
        <div><TextInput label={t("apply.s.numUsers")} value={data.numUsers} onChange={(v) => update("numUsers", v)} placeholder={t("apply.s.phUsers")} /></div>
      </div>
      <div><TextInput label={t("apply.s.milestone")} value={data.keyMilestone} onChange={(v) => update("keyMilestone", v)} placeholder={t("apply.s.phMilestone")} /></div>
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
          <SelectDropdown label={t("apply.s.track")} value={data.track} onChange={(v) => update("track", v)} options={TRACKS.map((k) => k)} labels={Object.fromEntries(TRACKS.map((k) => [k, t(`apply.track.${k}`)]))} placeholder={t("apply.s.phTrack")} />
        </div>
      </div>
      {data.cohort && <p className="font-body text-sm text-text-secondary">{t("apply.s.applyingTo", { cohort: data.cohort })}</p>}
      <div><TextInput label={t("apply.s.tools")} value={data.toolsInUse} onChange={(v) => update("toolsInUse", v)} placeholder={t("apply.s.phTools")} /></div>
      <div><TextArea label={t("apply.s.aiUseCase")} value={data.aiUseCase} onChange={(v) => update("aiUseCase", v)} placeholder={t("apply.s.phAiUseCase")} maxLength={500} rows={3} /></div>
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
      <div><TextInput label={t("apply.s.hear")} value={data.hearAboutUs} onChange={(v) => update("hearAboutUs", v)} placeholder={t("apply.s.phHear")} /></div>
      <div><TextArea label={t("apply.s.anythingElse")} value={data.anythingElse} onChange={(v) => update("anythingElse", v)} placeholder={t("apply.s.phElse")} maxLength={500} rows={3} /></div>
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
      <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} className="mt-0.5 accent-primary" />
      <span className="font-body text-sm text-text-secondary">{t("apply.s.confirmText")}</span>
    </label>
  </div>
  );
};

const Confetti = () => {
  const particles = Array.from({ length: 50 }, (_, i) => ({ id: i, x: Math.random() * 100, delay: Math.random() * 0.5, color: ["hsl(27 87% 54%)","hsl(12 72% 48%)","hsl(38 92% 50%)"][i % 3], duration: 1 + Math.random() * 1.5 }));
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
  const formTop = useRef<HTMLDivElement>(null);
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  // On step change: bring the form top into view and move focus to the step title, so keyboard
  // and screen-reader users land at the start of the new step.
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    formTop.current?.scrollIntoView?.({ behavior: "smooth", block: "start" });
    stepHeading.current?.focus({ preventScroll: true });
  }, [step]);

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
    if (Object.keys(e).length > 0) {
      // Focus the first field that needs attention, after React paints the error state.
      requestAnimationFrame(() => {
        const el = formTop.current?.querySelector<HTMLElement>('[aria-invalid="true"], [aria-describedby$="-err"] button');
        el?.focus();
      });
    }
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
      <div className="min-h-[70vh] flex items-center justify-center" role="status" aria-live="polite">
        {showConfetti && <Confetti />}
        <motion.div className="text-center max-w-md mx-auto px-6" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}>
          <motion.div className="w-20 h-20 rounded-full bg-cyan/10 flex items-center justify-center mx-auto mb-6"
            animate={{ boxShadow: ["0 0 0px hsl(27 87% 54%/0)","0 0 40px hsl(27 87% 54%/0.3)","0 0 0px hsl(27 87% 54%/0)"] }} transition={{ duration: 2, repeat: Infinity }}>
            <Rocket size={32} className="text-cyan" />
          </motion.div>
          <h2 className="font-display font-extrabold text-3xl md:text-4xl text-gradient mb-4">{t("apply.s.doneTitle")}</h2>
          <p className="font-body text-text-secondary mb-2">{t("apply.s.doneThanks")}</p>
          <p className="font-body text-text-secondary">{t("apply.s.doneBody")}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {user ? (
              <Link to="/dashboard/application" className="btn-press rounded-lg bg-primary px-6 py-3 font-body text-sm font-medium text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{t("apply.s.doneTrack")}</Link>
            ) : (
              <Link to="/signup" className="btn-press rounded-lg bg-primary px-6 py-3 font-body text-sm font-medium text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{t("apply.s.doneSignup")}</Link>
            )}
            <Link to="/cohorts" className="btn-press rounded-lg border border-primary/40 px-6 py-3 font-body text-sm text-primary hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{t("nav.cohorts")}</Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="py-12" ref={formTop}>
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
            <motion.div role="progressbar" aria-valuemin={1} aria-valuemax={5} aria-valuenow={step + 1} aria-label={t("apply.s.progress")} className="h-full bg-gradient-to-r from-cyan to-purple rounded-full" animate={{ width: `${((step + 1) / 5) * 100}%` }} transition={{ duration: 0.4 }} />
          </div>
        </div>
        {/* Honeypot: invisible to people and screen readers. Bots fill it and the server drops the application. */}
        <div aria-hidden="true" className="absolute -start-[9999px] h-0 w-0 overflow-hidden">
          <label htmlFor="startup-hp">Leave this field empty</label>
          <input id="startup-hp" type="text" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
        </div>
        <h3 ref={stepHeading} tabIndex={-1} className="mb-6 font-display text-xl font-semibold text-foreground focus:outline-none">
          <span className="sr-only">{t("apply.s.stepOf", { n: step + 1, name: "" })}</span>{t(`apply.s.${STEP_KEYS[step]}`)}
        </h3>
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
            <button type="button" onClick={back} className="btn-press rounded-lg px-3 py-2 flex items-center gap-2 font-body text-sm text-text-secondary hover:text-foreground transition-colors"><ArrowLeft size={14} className="rtl:-scale-x-100" /> {t("apply.s.back")}</button>
          ) : <div />}
          {step < 4 ? (
            <motion.button type="button" onClick={next} className="px-6 py-2.5 rounded-lg bg-cyan text-cyan-foreground font-body font-medium text-sm inline-flex items-center gap-2" whileHover={{ boxShadow: "0 0 25px hsl(27 87% 54% / 0.35)" }} whileTap={{ scale: 0.97 }}>
              {t("apply.s.next")} <ArrowRight size={14} className="rtl:-scale-x-100" />
            </motion.button>
          ) : (
            <motion.button type="button" onClick={submit} disabled={submitting} aria-busy={submitting || undefined} className="px-8 py-3 rounded-lg bg-cyan text-cyan-foreground font-body font-medium text-sm inline-flex items-center gap-2 disabled:opacity-50" whileHover={{ boxShadow: "0 0 30px hsl(27 87% 54% / 0.45)" }} whileTap={{ scale: 0.97 }}>
              {submitting ? <motion.div className="w-4 h-4 border-2 border-cyan-foreground border-t-transparent rounded-full" animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} /> : <Sparkles size={14} />}
              {submitting ? t("apply.s.submitting") : t("apply.s.submit")}
            </motion.button>
          )}
        </div>
        <p className="mt-6 text-center font-body text-xs text-text-secondary">{t("apply.s.draftNote")}</p>
      </div>
    </div>
  );
};

export default StartupApplication;
