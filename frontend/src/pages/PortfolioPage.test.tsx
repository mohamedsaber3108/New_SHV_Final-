import { afterEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import { renderPage } from "@/test/renderPage";
import { contentApi } from "@/services/content";
import PortfolioPage from "./PortfolioPage";

afterEach(() => vi.restoreAllMocks());

const company = {
  name: "Acme AI", one_liner: "Support agents", one_liner_ar: "وكلاء دعم", sector: "AI", stage: "Seed",
  country: "Egypt", region: "MENA", website: "", logo: "", cohort: null, featured: false,
};

describe("Portfolio", () => {
  it("with nothing published: 'Our first cohort is forming' and an Apply link", async () => {
    vi.spyOn(contentApi, "portfolio").mockResolvedValue([]);
    renderPage(<PortfolioPage />);
    expect(await screen.findByRole("heading", { level: 1, name: "Our first cohort is forming" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Apply" })).toHaveAttribute("href", "/apply?type=startup");
  });

  it("shows companies published in the admin, in Arabic when filled in", async () => {
    vi.spyOn(contentApi, "portfolio").mockResolvedValue([company]);
    renderPage(<PortfolioPage />, { lang: "ar" });
    expect(await screen.findByText("Acme AI")).toBeInTheDocument();
    expect(screen.getByText("وكلاء دعم")).toBeInTheDocument();
  });
});
