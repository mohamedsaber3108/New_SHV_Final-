/**
 * Zod schemas for the lead forms. Messages are i18n keys (form.errors.*), translated at render time.
 * Field names match the backend serializer (POST /api/v1/leads/).
 */
import { z } from "zod";

export type LeadType = "vendor" | "partner" | "games" | "waitlist";

const required = z.string({ required_error: "form.errors.required" }).trim().min(1, "form.errors.required");
const email = z.string().trim().min(1, "form.errors.required").email("form.errors.email");
const url = z.string().trim().min(1, "form.errors.required").url("form.errors.url");
const optionalUrl = z.string().trim().url("form.errors.url").or(z.literal("")).default("");
const optionalText = z.string().trim().max(3000, "form.errors.tooLong").default("");
const teamSize = z.coerce
  .number({ invalid_type_error: "form.errors.number" })
  .int("form.errors.number")
  .min(1, "form.errors.number")
  .max(100000, "form.errors.number");

const base = { name: required, email };

export const vendorSchema = z
  .object({
    ...base,
    company: required,
    website: url,
    product_category: required,
    has_startup_program: z.boolean().default(false),
    startup_program_url: optionalUrl,
    mena_presence: z.boolean().default(false),
    interest: z.enum(["operator", "channel", "distributor", "cohort_partner"], {
      errorMap: () => ({ message: "form.errors.required" }),
    }),
    role: z.string().trim().max(100).default(""),
    message: optionalText,
  })
  .refine((v) => !v.has_startup_program || v.startup_program_url !== "", {
    path: ["startup_program_url"],
    message: "form.errors.required",
  });

export const partnerSchema = z.object({
  ...base,
  company: required,
  country: required,
  locally_registered: z.boolean().default(false),
  partner_type: z.enum(["advisor", "implementation", "country", "ecosystem"], {
    errorMap: () => ({ message: "form.errors.required" }),
  }),
  team_size: teamSize,
  certifications: z.string().trim().max(500).default(""),
  message: optionalText,
});

export const gamesSchema = z.object({
  ...base,
  company: required,
  country: required,
  team_size: teamSize,
  engine: required,
  interest: z.enum(["gateway", "studio_services", "cohort"], {
    errorMap: () => ({ message: "form.errors.required" }),
  }),
  message: optionalText,
});

export const waitlistSchema = z.object({
  ...base,
  cohort: z.string().trim().max(40).default(""),
});

export const leadSchemas = {
  vendor: vendorSchema,
  partner: partnerSchema,
  games: gamesSchema,
  waitlist: waitlistSchema,
} as const;

/** Turn validated form values into the API body (certifications "a, b" becomes ["a","b"]). */
export const toPayload = (type: LeadType, values: Record<string, unknown>, extra: { source_path: string; language: string; hp: string }) => {
  const body: Record<string, unknown> = { ...values, type, ...extra };
  if (typeof body.certifications === "string") {
    body.certifications = body.certifications
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  if (type === "vendor" && !body.has_startup_program) delete body.startup_program_url;
  return body;
};

export type FieldKind = "text" | "email" | "url" | "number" | "textarea" | "select" | "checkbox";
export interface FieldDef {
  name: string;
  kind: FieldKind;
  /** i18n group for select options: form.options.<group>.<value> */
  options?: string[];
  optionGroup?: string;
  /** Only render when this boolean field is checked. */
  showIf?: string;
  autoComplete?: string;
}

export const fieldDefs: Record<LeadType, FieldDef[]> = {
  vendor: [
    { name: "company", kind: "text", autoComplete: "organization" },
    { name: "website", kind: "url", autoComplete: "url" },
    { name: "product_category", kind: "text" },
    { name: "has_startup_program", kind: "checkbox" },
    { name: "startup_program_url", kind: "url", showIf: "has_startup_program" },
    { name: "mena_presence", kind: "checkbox" },
    { name: "interest", kind: "select", optionGroup: "vendorInterest", options: ["operator", "channel", "distributor", "cohort_partner"] },
    { name: "name", kind: "text", autoComplete: "name" },
    { name: "role", kind: "text", autoComplete: "organization-title" },
    { name: "email", kind: "email", autoComplete: "email" },
    { name: "message", kind: "textarea" },
  ],
  partner: [
    { name: "company", kind: "text", autoComplete: "organization" },
    { name: "country", kind: "text", autoComplete: "country-name" },
    { name: "locally_registered", kind: "checkbox" },
    { name: "partner_type", kind: "select", optionGroup: "partnerType", options: ["advisor", "implementation", "country", "ecosystem"] },
    { name: "team_size", kind: "number" },
    { name: "certifications", kind: "text" },
    { name: "name", kind: "text", autoComplete: "name" },
    { name: "email", kind: "email", autoComplete: "email" },
    { name: "message", kind: "textarea" },
  ],
  games: [
    { name: "company", kind: "text" },
    { name: "country", kind: "text", autoComplete: "country-name" },
    { name: "team_size", kind: "number" },
    { name: "engine", kind: "text" },
    { name: "interest", kind: "select", optionGroup: "gamesInterest", options: ["gateway", "studio_services", "cohort"] },
    { name: "name", kind: "text", autoComplete: "name" },
    { name: "email", kind: "email", autoComplete: "email" },
    { name: "message", kind: "textarea" },
  ],
  waitlist: [
    { name: "name", kind: "text", autoComplete: "name" },
    { name: "email", kind: "email", autoComplete: "email" },
  ],
};
