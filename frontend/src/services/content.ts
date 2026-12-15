/**
 * Content the owner manages in the admin (Site content). Only published rows come back.
 * Nothing is made up: when the API cannot be reached the request fails and the page shows an error
 * with a retry (pages read isError). An empty list means the admin has published nothing yet.
 */
import axios from "axios";
import { useQuery } from "@tanstack/react-query";
import type { Lang } from "@/i18n";

const BASE_URL = (import.meta.env.VITE_API_URL as string | undefined) || "http://localhost:8000/api/v1";
const publicApi = axios.create({ baseURL: BASE_URL, timeout: 8000 });

export interface PortfolioCompany {
  name: string;
  one_liner: string;
  one_liner_ar: string;
  sector: string;
  stage: string;
  country: string;
  region: string;
  website: string;
  logo: string;
  cohort: string | null;
  featured: boolean;
}
export interface TeamMember {
  name: string;
  name_ar: string;
  role: string;
  role_ar: string;
  bio: string;
  bio_ar: string;
  photo: string;
  linkedin: string;
}
export interface TimelineEntry {
  year: string;
  title: string;
  title_ar: string;
  body: string;
  body_ar: string;
}
export interface Article {
  slug: string;
  title: string;
  title_ar: string;
  excerpt: string;
  excerpt_ar: string;
  category: string;
  author: string;
  cover: string;
  published_at: string | null;
  featured: boolean;
  body?: string;
  body_ar?: string;
}
export interface SiteEvent {
  uuid: string;
  title: string;
  title_ar: string;
  date: string;
  location: string;
  description: string;
  description_ar: string;
  registration_url: string;
  tags: string[];
}
export interface SiteSettings {
  contact_email: string;
  linkedin_url: string;
  x_url: string;
  instagram_url: string;
  announcement: string;
  announcement_ar: string;
  announcement_url: string;
  show_games: boolean;
  show_insights: boolean;
  show_events: boolean;
  show_invest: boolean;
  applications_paused: boolean;
}

/** Used when the API is down: everything optional stays visible, nothing invented is shown. */
export const DEFAULT_SETTINGS: SiteSettings = {
  contact_email: "",
  linkedin_url: "",
  x_url: "",
  instagram_url: "",
  announcement: "",
  announcement_ar: "",
  announcement_url: "",
  show_games: true,
  show_insights: true,
  show_events: true,
  show_invest: false,
  applications_paused: false,
};

const list = async <T>(path: string): Promise<T[]> => {
  const { data } = await publicApi.get(path, { params: { page_size: 100 } });
  const body = data?.data;
  return Array.isArray(body) ? body : (body?.results ?? []);
};

export const contentApi = {
  portfolio: () => list<PortfolioCompany>("/portfolio/"),
  team: () => list<TeamMember>("/team/"),
  timeline: () => list<TimelineEntry>("/timeline/"),
  articles: () => list<Article>("/insights/"),
  events: () => list<SiteEvent>("/events/"),
  article: async (slug: string): Promise<Article | null> => {
    try {
      const { data } = await publicApi.get(`/insights/${encodeURIComponent(slug)}/`);
      return data?.data ?? null;
    } catch (err) {
      // 404 = no such article (the page shows "not found"); anything else is a real failure.
      if ((err as { response?: { status?: number } })?.response?.status === 404) return null;
      throw err;
    }
  },
  site: async (): Promise<SiteSettings> => {
    try {
      const { data } = await publicApi.get("/site/");
      return { ...DEFAULT_SETTINGS, ...(data?.data ?? {}) };
    } catch {
      return DEFAULT_SETTINGS;
    }
  },
};

/** Pick the Arabic field when the page is Arabic and the admin filled it in. */
export const localized = (lang: Lang, en: string, ar?: string) => (lang === "ar" && ar ? ar : en);

const STALE = 5 * 60 * 1000;
export const usePortfolio = () => useQuery({ queryKey: ["portfolio"], queryFn: contentApi.portfolio, staleTime: STALE });
export const useTeam = () => useQuery({ queryKey: ["team"], queryFn: contentApi.team, staleTime: STALE });
export const useTimeline = () => useQuery({ queryKey: ["timeline"], queryFn: contentApi.timeline, staleTime: STALE });
export const useArticles = () => useQuery({ queryKey: ["articles"], queryFn: contentApi.articles, staleTime: STALE });
export const useArticle = (slug: string) =>
  useQuery({ queryKey: ["article", slug], queryFn: () => contentApi.article(slug), staleTime: STALE });
export const useEvents = () => useQuery({ queryKey: ["events"], queryFn: contentApi.events, staleTime: STALE });
export const useSiteSettings = () =>
  useQuery({ queryKey: ["site"], queryFn: contentApi.site, staleTime: STALE, placeholderData: DEFAULT_SETTINGS });
