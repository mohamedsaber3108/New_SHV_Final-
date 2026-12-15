import { useState } from "react";
import { useForm, type FieldValues, type Resolver } from "react-hook-form";
import type { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocation } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useI18n } from "@/i18n";
import { leadsApi } from "@/services/gateway";
import { fieldDefs, leadSchemas, toPayload, type FieldDef, type LeadType } from "./leadSchemas";

interface LeadFormProps {
  type: LeadType;
  /** Values that are not shown as inputs, e.g. { cohort: "c01" } for the waitlist. */
  hidden?: Record<string, string>;
  /** Initial values for visible fields, e.g. { interest: "studio_services" }. */
  defaults?: Record<string, string>;
  submitLabel?: string;
  onSuccess?: () => void;
  className?: string;
}

const selectClass =
  "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

/** One form component for every lead type. Schema, fields and API body follow `type`. */
const LeadForm = ({ type, hidden = {}, defaults = {}, submitLabel, onSuccess, className = "" }: LeadFormProps) => {
  const { t, lang } = useI18n();
  const location = useLocation();
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "throttled" | "network">("idle");

  const form = useForm<FieldValues>({
    // One component serves four schemas, so the resolver is typed for generic field values.
    resolver: zodResolver(leadSchemas[type] as z.ZodType<FieldValues, FieldValues>) as Resolver<FieldValues>,
    defaultValues: { ...defaults, ...hidden },
    mode: "onTouched",
  });
  const {
    register,
    handleSubmit,
    setError,
    reset,
    watch,
    formState: { errors },
  } = form;

  const errorText = (name: string) => {
    const message = errors[name]?.message;
    if (typeof message !== "string") return null;
    return message.startsWith("form.errors.") ? t(message) : message;
  };

  const onSubmit = handleSubmit(async (values) => {
    setStatus("sending");
    const honeypot = (document.getElementById(`${type}-hp`) as HTMLInputElement | null)?.value ?? "";
    const result = await leadsApi.create(
      toPayload(type, values, { source_path: location.pathname, language: lang, hp: honeypot }),
    );
    if (result.ok) {
      reset({ ...hidden });
      setStatus("done");
      onSuccess?.();
      return;
    }
    if (result.fieldErrors && Object.keys(result.fieldErrors).length > 0) {
      for (const [field, messages] of Object.entries(result.fieldErrors)) {
        setError(field, { type: "server", message: Array.isArray(messages) ? String(messages[0]) : String(messages) });
      }
      setStatus("idle");
      return;
    }
    setStatus(result.failure === "throttled" ? "throttled" : "network");
  });

  if (status === "done") {
    return (
      <div role="status" className={`rounded-xl border border-primary/40 bg-card p-6 ${className}`}>
        <p className="font-display text-xl font-semibold text-foreground">{t(`form.success.${type}.title`)}</p>
        <p className="mt-2 font-body text-sm text-text-secondary">{t(`form.success.${type}.body`)}</p>
      </div>
    );
  }

  const renderField = (def: FieldDef) => {
    if (def.showIf && !watch(def.showIf)) return null;
    const id = `${type}-${def.name}`;
    const errId = `${id}-error`;
    const err = errorText(def.name);
    const aria = { "aria-invalid": err ? true : undefined, "aria-describedby": err ? errId : undefined };
    const label = t(`form.fields.${def.name}`);

    let control: JSX.Element;
    switch (def.kind) {
      case "textarea":
        control = <Textarea id={id} rows={4} {...aria} {...register(def.name)} />;
        break;
      case "select":
        control = (
          <select id={id} className={selectClass} defaultValue="" {...aria} {...register(def.name)}>
            <option value="" disabled>
              {t("form.choose")}
            </option>
            {def.options?.map((o) => (
              <option key={o} value={o}>
                {t(`form.options.${def.optionGroup}.${o}`)}
              </option>
            ))}
          </select>
        );
        break;
      case "checkbox":
        return (
          <div key={def.name} className="flex items-center gap-3">
            <input
              id={id}
              type="checkbox"
              className="h-6 w-6 shrink-0 rounded border-input accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              {...register(def.name)}
            />
            <Label htmlFor={id} className="font-body text-sm text-foreground">
              {label}
            </Label>
          </div>
        );
      default:
        control = (
          <Input
            id={id}
            type={def.kind === "number" ? "number" : def.kind}
            inputMode={def.kind === "number" ? "numeric" : undefined}
            min={def.kind === "number" ? 1 : undefined}
            autoComplete={def.autoComplete}
            // Emails, URLs and numbers are always typed left-to-right, even on an Arabic page.
            dir={["email", "url", "number"].includes(def.kind) ? "ltr" : undefined}
            {...aria}
            {...register(def.name)}
          />
        );
    }
    return (
      <div key={def.name} className="space-y-1.5">
        <Label htmlFor={id} className="font-body text-sm text-foreground">
          {label}
        </Label>
        {control}
        {err && (
          <p id={errId} className="font-body text-xs text-destructive">
            {err}
          </p>
        )}
      </div>
    );
  };

  return (
    <form onSubmit={onSubmit} noValidate className={`space-y-5 ${className}`} aria-label={t(`form.title.${type}`)}>
      {/* Honeypot: invisible to people and to screen readers. Bots fill it, the server drops the lead. */}
      <div aria-hidden="true" className="absolute -start-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor={`${type}-hp`}>Leave this field empty</label>
        <input id={`${type}-hp`} type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>

      {fieldDefs[type].map(renderField)}

      {(status === "throttled" || status === "network") && (
        <p role="alert" className="font-body text-sm text-destructive">
          {t(status === "throttled" ? "form.errors.throttled" : "form.errors.network")}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="rounded-lg bg-primary px-6 py-3 font-body text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-60"
      >
        {status === "sending" ? t("form.sending") : (submitLabel ?? t(`form.submit.${type}`))}
      </button>
    </form>
  );
};

export default LeadForm;
