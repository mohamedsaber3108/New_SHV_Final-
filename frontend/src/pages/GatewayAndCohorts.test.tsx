import { afterEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import { gatewayApi } from "@/services/gateway";
import { renderPage } from "@/test/renderPage";
import GatewayPage from "./GatewayPage";
import CohortsPage from "./CohortsPage";

afterEach(() => vi.restoreAllMocks());

describe("GatewayPage", () => {
  it("with no active programs: shows categories, no vendor names, the empty message and Apply", async () => {
    vi.spyOn(gatewayApi, "programs").mockResolvedValue([]);
    renderPage(<GatewayPage />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("One application. The global stack, implemented.");
    expect(await screen.findByText("Programs announced soon")).toBeInTheDocument();
    for (const label of ["Cloud", "AI models", "Customer support & AI agents", "CRM", "Dev tools"]) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }
    expect(screen.queryByText(/AWS|NVIDIA|Microsoft|Google|Zendesk|HubSpot/)).toBeNull();
    expect(screen.getAllByRole("link", { name: "Apply" })[0]).toHaveAttribute("href", "/apply?type=startup");
  });

  it("lists active programs when there are some", async () => {
    vi.spyOn(gatewayApi, "programs").mockResolvedValue([
      { id: "x", name: "Acme Startups", vendor: "Acme", pillars: ["tech"], category: "cloud", public_benefit: "Credits" },
    ]);
    renderPage(<GatewayPage />);
    expect(await screen.findByText("Acme Startups")).toBeInTheDocument();
    expect(screen.queryByText("Programs announced soon")).toBeNull();
  });

  it("shows the three tracks with the new equity wording and a Terms link", async () => {
    vi.spyOn(gatewayApi, "programs").mockResolvedValue([]);
    renderPage(<GatewayPage />);
    expect(screen.getAllByText("Equity terms shared during selection").length).toBeGreaterThan(0);
    expect(screen.queryByText(/TBD with counsel/)).toBeNull();
    expect(screen.getByRole("link", { name: "Terms apply" })).toHaveAttribute("href", "/terms");
  });

  it("renders in Arabic", async () => {
    vi.spyOn(gatewayApi, "programs").mockResolvedValue([]);
    renderPage(<GatewayPage />, { lang: "ar" });
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("طلب واحد");
    expect(await screen.findByText("البرامج هتتعلن قريب")).toBeInTheDocument();
  });
});

describe("CohortsPage", () => {
  const draft = {
    id: "c01", name: "Cohort 01", theme: "AI for Customer Operations", pillar: "tech", size_target: 12, weeks: 12,
    starts_on: null, ends_on: null, apply_open: null, apply_close: null, status: "upcoming" as const,
    applications_open: false, dates_tba: true,
  };

  it("shows a draft cohort as upcoming with dates TBA, and the waitlist", async () => {
    vi.spyOn(gatewayApi, "cohorts").mockResolvedValue([draft]);
    renderPage(<CohortsPage />);
    expect(await screen.findByText("AI for Customer Operations")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Upcoming" })).toBeInTheDocument();
    expect(screen.getByText("Applications opening soon. Dates to be announced.")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Apply to this cohort" })).toBeNull();
    expect(screen.getByRole("button", { name: "Join the waitlist" })).toBeInTheDocument();
  });

  it("links an open cohort to the apply form with the cohort id", async () => {
    vi.spyOn(gatewayApi, "cohorts").mockResolvedValue([
      { ...draft, status: "open", applications_open: true, dates_tba: false, apply_open: "2027-01-01", apply_close: "2027-02-01" },
    ]);
    renderPage(<CohortsPage />);
    const link = await screen.findByRole("link", { name: "Apply to this cohort" });
    expect(link).toHaveAttribute("href", "/apply?type=startup&cohort=c01");
    expect(screen.queryByRole("button", { name: "Join the waitlist" })).toBeNull();
  });

  it("includes FAQ answers from faq.md", async () => {
    vi.spyOn(gatewayApi, "cohorts").mockResolvedValue([draft]);
    renderPage(<CohortsPage />);
    expect(await screen.findByText("Does SHV take equity?")).toBeInTheDocument();
  });
});
