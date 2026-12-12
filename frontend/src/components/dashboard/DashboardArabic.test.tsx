/** Signed-in dashboard: every screen renders in Arabic with no English-only text. */
import { afterEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import { renderPage } from "@/test/renderPage";
import { AuthProvider } from "@/contexts/AuthContext";
import { applicationApi, eventsApi } from "@/services/api";
import DashboardSidebar from "./DashboardSidebar";
import DashboardOverview from "./DashboardOverview";
import DashboardApplication from "./DashboardApplication";
import DashboardEvents from "./DashboardEvents";
import DashboardMessages from "./DashboardMessages";
import DashboardPortfolio from "./DashboardPortfolio";
import DashboardSettings from "./DashboardSettings";

// Brand, the photo hint's format names, and the user's own data may stay Latin.
const ALLOWED = [/^SHV$/, /^LinkedIn$/, /^[A-Z]{2}$/, /^—$/, /@/];

const englishOnly = (root: HTMLElement) => {
  const bad: string[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement;
    if (!el || el.closest("[aria-hidden='true']")) continue;
    const text = (n.textContent ?? "").replace(/\s+/g, " ").trim();
    if (!text || /[\u0600-\u06FF]/.test(text) || !/[A-Za-z]{2,}/.test(text)) continue;
    if (!ALLOWED.some((re) => re.test(text))) bad.push(text);
  }
  return bad;
};

afterEach(() => vi.restoreAllMocks());

const app = {
  startup_name: "Acme AI", status: "under_review", track: "paid", offerings: ["crm"], one_liner: "وكلاء دعم",
  created_at: "2027-01-01T00:00:00Z", admin_notes: "",
};

describe("dashboard in Arabic", () => {
  it.each([
    ["sidebar", () => <DashboardSidebar collapsed={false} setCollapsed={() => {}} />],
    ["messages", DashboardMessages],
    ["portfolio", DashboardPortfolio],
    ["settings", DashboardSettings],
  ] as const)("%s", (_n, C) => {
    const { container } = renderPage(<AuthProvider><C /></AuthProvider>, { lang: "ar" });
    expect(englishOnly(container)).toEqual([]);
  });

  it("overview and application with a real application", async () => {
    vi.spyOn(applicationApi, "getMine").mockResolvedValue({ data: { data: app } } as never);
    const { container } = renderPage(<AuthProvider><DashboardOverview /><DashboardApplication /></AuthProvider>, { lang: "ar" });
    expect((await screen.findAllByText("تحت المراجعة")).length).toBeGreaterThan(0);
    expect(englishOnly(container).filter((t) => t !== "Acme AI")).toEqual([]);
  });

  it("events empty state", async () => {
    vi.spyOn(eventsApi, "list").mockResolvedValue({ data: { data: { results: [], count: 0 } } } as never);
    const { container } = renderPage(<DashboardEvents />, { lang: "ar" });
    expect(await screen.findByText("مفيش فعاليات قادمة لسه.")).toBeInTheDocument();
    expect(englishOnly(container)).toEqual([]);
  });
});
