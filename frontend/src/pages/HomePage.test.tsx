import { afterEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import { contentApi, DEFAULT_SETTINGS } from "@/services/content";
import { gatewayApi } from "@/services/gateway";
import { renderPage } from "@/test/renderPage";
import HomePage from "./HomePage";

vi.mock("@/components/hero/HeroGlobe", () => ({ default: () => null }));

const draft = {
  id: "c01", name: "Cohort 01", theme: "AI for Customer Operations", pillar: "tech", size_target: 12, weeks: 12,
  starts_on: null, ends_on: null, apply_open: null, apply_close: null, status: "upcoming" as const,
  applications_open: false, dates_tba: true,
};

const mockApi = (stats: unknown[] = [], cohorts: unknown[] = [draft]) => {
  vi.spyOn(gatewayApi, "stats").mockResolvedValue(stats as never);
  vi.spyOn(gatewayApi, "cohorts").mockResolvedValue(cohorts as never);
};

afterEach(() => vi.restoreAllMocks());

describe("HomePage", () => {
  it("hero: new headline, sub and the two CTAs", () => {
    mockApi();
    renderPage(<HomePage />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "The gateway for global technology into MENA & Africa's startups.",
    );
    expect(screen.getByRole("link", { name: "Apply as a startup" })).toHaveAttribute("href", "/apply?type=startup");
    expect(screen.getByRole("link", { name: "Partner as a vendor" })).toHaveAttribute("href", "/vendors#contact");
  });

  it("removes the old perks copy and every old hard-coded claim", () => {
    mockApi();
    const { container } = renderPage(<HomePage />);
    const text = container.textContent ?? "";
    expect(text).not.toMatch(/We invest differently/);
    expect(text).not.toMatch(/Venture Studio/);
    expect(text).not.toMatch(/\$500K|\$50M|24\+|12 Countries|Countries Reached/);
    expect(text).not.toMatch(/USAM|RAISE|Flowly/);
  });

  it("hides the stats bar when there are no verified stats", async () => {
    mockApi([]);
    renderPage(<HomePage />);
    await screen.findByText("Cohort 01 — AI for Customer Operations —", { exact: false });
    expect(screen.queryByText("Vendor programs")).toBeNull();
  });

  it("shows verified stats when the API returns them", async () => {
    mockApi([{ key: "vendor_programs", label: "Vendor programs", value: 3 }]);
    renderPage(<HomePage />);
    expect((await screen.findAllByText("Vendor programs")).length).toBeGreaterThan(0);
  });

  it("cohort band: first cohort, applications opening soon, and a waitlist", async () => {
    mockApi();
    renderPage(<HomePage />);
    const line = await screen.findByText("Cohort 01 — AI for Customer Operations —", { exact: false });
    expect(line).toHaveTextContent("applications opening soon");
    expect(await screen.findByRole("button", { name: "Join the waitlist" })).toBeInTheDocument();
  });

  it("has the three how-it-works steps, vendor band, network band and the games teaser", () => {
    mockApi();
    renderPage(<HomePage />);
    for (const s of ["Apply once.", "Get implemented.", "Grow with us."]) expect(screen.getByText(s)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Become a vendor partner" })).toHaveAttribute("href", "/vendors");
    expect(screen.getByRole("link", { name: "Join the network" })).toHaveAttribute("href", "/network");
    expect(screen.getByText("Coming 2027")).toBeInTheDocument();
  });

  it("vendor band lists the four services and the network hub names every side", () => {
    mockApi();
    renderPage(<HomePage />);
    for (const s of ["Sourcing", "Localization", "Activation", "Conversion reporting"]) {
      expect(screen.getByRole("heading", { level: 3, name: s })).toBeInTheDocument();
    }
    for (const s of ["Global vendors", "Implementation partners", "Sub-distributors", "Startups"]) {
      expect(screen.getAllByText(s).length).toBeGreaterThan(0);
    }
    for (const s of ["Programs", "Implementation", "Cohorts"]) expect(screen.getAllByText(s).length).toBeGreaterThan(0);
  });

  it("portfolio: with nothing published it shows the first-cohort note", async () => {
    mockApi();
    vi.spyOn(contentApi, "portfolio").mockResolvedValue([]);
    renderPage(<HomePage />);
    expect(await screen.findByRole("heading", { name: "Our first cohort is forming" })).toBeInTheDocument();
  });

  it("hides the games teaser when Site settings turn Games off", async () => {
    mockApi();
    vi.spyOn(contentApi, "site").mockResolvedValue({ ...DEFAULT_SETTINGS, show_games: false });
    renderPage(<HomePage />);
    await waitFor(() => expect(screen.queryByText("Coming 2027")).toBeNull());
  });

  it("renders in Arabic", () => {
    mockApi();
    renderPage(<HomePage />, { lang: "ar" });
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("بوابة التكنولوجيا العالمية");
    expect(screen.getByRole("link", { name: "قدّم كستارت أب" })).toBeInTheDocument();
  });
});
