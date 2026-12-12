import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import { renderPage } from "@/test/renderPage";
import { StartupDashboardView } from "./DashboardStartup";
import { flags } from "@/lib/flags";

const data = {
  application: { startup_name: "Acme AI", status: "under_review", track: "paid" },
  cohort: { id: "c01", name: "Cohort 01", theme: "AI for Customer Operations", status: "upcoming" as const, applications_open: false, dates_tba: true, starts_on: null, apply_close: null },
  programs: [
    { id: "a", name: "Acme Startups", vendor: "Acme", activated_on: "2027-01-05", converted_on: null, status: "activated" as const },
    { id: "b", name: "Acme Pro", vendor: "Acme", activated_on: null, converted_on: null, status: "pending" as const },
  ],
  milestones: [
    { title: "Kickoff", status: "done" as const, due_on: null, done_on: null },
    { title: "Agent live", status: "todo" as const, due_on: null, done_on: null },
  ],
};
const view = (d: typeof data | null, lang: "en" | "ar" = "en") => renderPage(<StartupDashboardView data={d} />, { lang });

describe("startup dashboard (phase 2)", () => {
  it("is off by default", () => {
    expect(flags.dashboardV2).toBe(false);
  });

  it("shows programs with activation status, milestones and the cohort", () => {
    view(data);
    expect(screen.getByRole("heading", { name: "Acme AI" })).toBeInTheDocument();
    expect(screen.getByText("Activated")).toBeInTheDocument();
    expect(screen.getByText("Waiting for activation")).toBeInTheDocument();
    expect(screen.getByText("1 of 2 done")).toBeInTheDocument();
    expect(screen.getByText("Cohort 01 — AI for Customer Operations")).toBeInTheDocument();
    expect(screen.getByText("Dates to be announced.")).toBeInTheDocument();
  });

  it("invites a startup without an application to apply", () => {
    view(null);
    expect(screen.getByRole("link", { name: "Apply" })).toHaveAttribute("href", "/apply?type=startup");
  });

  it("renders in Arabic", () => {
    view(data, "ar");
    expect(screen.getByText("اتفعّل")).toBeInTheDocument();
    expect(screen.getByText("1 من 2 خلصوا")).toBeInTheDocument();
  });
});
