/**
 * Public gateway data: API first, static JSON fallback (src/data, copied from content/data).
 * The fallback applies the same public rules as the backend, so a page looks the same
 * whether the API answers or not:
 *   programs  -> status "active" only
 *   cohorts   -> "idea" hidden, "draft" shown as upcoming with dates TBA
 *   stats     -> verified and value not null / not zero
 *   ecosystem -> status "active" only
 */
import axios from "axios";
import { useQuery } from "@tanstack/react-query";
import programsData from "@/data/programs.json";
import cohortsData from "@/data/cohorts.json";
import offeringsData from "@/data/offerings.json";
import statsData from "@/data/stats.json";
import ecosystemData from "@/data/ecosystem.json";

const BASE_URL = (import.meta.env.VITE_API_URL as string | undefined) || "http://localhost:8000/api/v1";

// Public endpoints need no token, so use a plain client (no auth interceptors or redirects).
const publicApi = axios.create({ baseURL: BASE_URL, timeout: 8000 });

export interface Program {
  id: string;
  name: string;
  vendor: string;
  pillars: string[];
  category: string;
  public_benefit: string;
  shv_role?: string;
}
export interface Offering {
  id: string;
  label: string;
  type: "program" | "service" | "network";
}
export type CohortStatus = "open" | "upcoming" | "past";
export interface Cohort {
  id: string;
  name: string;
  theme: string;
  pillar: string;
  size_target: number | null;
  weeks: number | null;
  starts_on: string | null;
  ends_on: string | null;
  apply_open: string | null;
  apply_close: string | null;
  status: CohortStatus;
  applications_open: boolean;
  dates_tba: boolean;
}
export interface Stat {
  key: string;
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
}
export interface EcosystemEntry {
  name: string;
  type: string;
  logo: string;
  url: string;
}
export interface Track {
  id: string;
  label: string;
  gives: string;
  asks: string;
}

/** Tracks are static copy (see content/data/cohorts.json). */
export const tracks: Track[] = cohortsData.tracks as Track[];

// ── Fallback adapters (pure, tested) ───────────────────────────────────────────

const today = () => new Date().toISOString().slice(0, 10);

export const fallbackPrograms = (pillar?: string): Program[] =>
  (programsData.programs as Array<Record<string, unknown>>)
    .filter((p) => p.status === "active")
    .filter((p) => !pillar || ((p.pillar as string[]) ?? []).includes(pillar))
    .map((p) => ({
      id: p.id as string,
      name: p.program as string,
      vendor: p.vendor as string,
      pillars: (p.pillar as string[]) ?? [],
      category: (p.category as string) ?? "",
      public_benefit: (p.public_benefit as string) ?? "",
      shv_role: p.shv_role as string | undefined,
    }));

export const fallbackOfferings = (): Offering[] => offeringsData.offerings as Offering[];

export const fallbackCohorts = (status?: CohortStatus, now: string = today()): Cohort[] => {
  const rows = (cohortsData.cohorts as Array<Record<string, unknown>>)
    .filter((c) => c.status !== "idea")
    .map((c): Cohort => {
      const apply_open = (c.apply_open as string | null) ?? null;
      const apply_close = (c.apply_close as string | null) ?? null;
      const ends_on = (c.ends_on as string | null) ?? null;
      const draft = c.status === "draft";
      const open = !draft && !!apply_open && apply_open <= now && (!apply_close || now <= apply_close);
      const past = !draft && !!ends_on && ends_on < now;
      return {
        id: c.id as string,
        name: c.name as string,
        theme: (c.theme as string) ?? "",
        pillar: (c.pillar as string) ?? "tech",
        size_target: (c.size_target as number) ?? null,
        weeks: (c.weeks as number) ?? null,
        starts_on: (c.starts_on as string | null) ?? null,
        ends_on,
        apply_open,
        apply_close,
        status: past ? "past" : open ? "open" : "upcoming",
        applications_open: open,
        dates_tba: draft || !(apply_open || c.starts_on),
      };
    });
  return status ? rows.filter((c) => c.status === status) : rows;
};

export const fallbackStats = (): Stat[] =>
  (statsData.stats as Array<Record<string, unknown>>)
    .filter((s) => s.verified === true && typeof s.value === "number" && s.value !== 0)
    .map((s) => ({
      key: s.key as string,
      label: s.label as string,
      value: s.value as number,
      prefix: (s.prefix as string) ?? "",
      suffix: (s.suffix as string) ?? "",
    }));

export const fallbackEcosystem = (): EcosystemEntry[] =>
  (ecosystemData.ecosystem as Array<Record<string, unknown>>)
    .filter((e) => e.status === "active")
    .map((e) => ({ name: e.name as string, type: (e.type as string) ?? "", logo: "", url: "" }));

// ── API + fallback ─────────────────────────────────────────────────────────────

interface Page<T> {
  results: T[];
}

const get = async <T>(path: string, params: Record<string, string | number | undefined>, fallback: () => T[]) => {
  try {
    const { data } = await publicApi.get<{ success: boolean; data: Page<T> | T[] }>(path, {
      params: { page_size: 100, ...params },
    });
    const body = data.data;
    return Array.isArray(body) ? body : body.results;
  } catch (error) {
    if (import.meta.env.DEV) console.warn(`[gateway] ${path} failed, using static data`, error);
    return fallback();
  }
};

export const gatewayApi = {
  programs: (pillar?: string) =>
    get<Program>("/programs/", { status: "active", pillar }, () => fallbackPrograms(pillar)),
  offerings: () => get<Offering>("/offerings/", {}, fallbackOfferings),
  cohorts: (status?: CohortStatus) => get<Cohort>("/cohorts/", { status }, () => fallbackCohorts(status)),
  stats: () => get<Stat>("/stats/", {}, fallbackStats),
  ecosystem: () => get<EcosystemEntry>("/ecosystem/", {}, fallbackEcosystem),
};

// ── Hooks (5 minute stale time) ────────────────────────────────────────────────

const STALE = 5 * 60 * 1000;

export const usePrograms = (pillar?: string) =>
  useQuery({ queryKey: ["programs", pillar], queryFn: () => gatewayApi.programs(pillar), staleTime: STALE });
export const useOfferings = () =>
  useQuery({ queryKey: ["offerings"], queryFn: gatewayApi.offerings, staleTime: STALE });
export const useCohorts = (status?: CohortStatus) =>
  useQuery({ queryKey: ["cohorts", status], queryFn: () => gatewayApi.cohorts(status), staleTime: STALE });
export const useStats = () => useQuery({ queryKey: ["stats"], queryFn: gatewayApi.stats, staleTime: STALE });
export const useEcosystem = () =>
  useQuery({ queryKey: ["ecosystem"], queryFn: gatewayApi.ecosystem, staleTime: STALE });

// ── Lead capture ───────────────────────────────────────────────────────────────

export interface LeadResult {
  ok: boolean;
  /** Field errors from the server (400), keyed by field name. */
  fieldErrors?: Record<string, string[]>;
  /** "throttled" (429) or "network" for everything else that failed. */
  failure?: "throttled" | "network";
}

export const leadsApi = {
  async create(body: Record<string, unknown>): Promise<LeadResult> {
    try {
      await publicApi.post("/leads/", body);
      return { ok: true };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 400) {
          const errors = error.response.data?.errors;
          return { ok: false, fieldErrors: errors && typeof errors === "object" ? errors : {} };
        }
        if (error.response?.status === 429) return { ok: false, failure: "throttled" };
      }
      return { ok: false, failure: "network" };
    }
  },
};
