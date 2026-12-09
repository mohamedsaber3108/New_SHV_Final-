import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import { renderPage } from "@/test/renderPage";
import { allCompanies, companies } from "@/data/portfolioData";
import PortfolioPage from "./PortfolioPage";

describe("Portfolio", () => {
  it("no company is public until it is verified in the data file", () => {
    expect(allCompanies.length).toBe(24);
    expect(allCompanies.every((c) => c.verified === false)).toBe(true);
    expect(companies).toEqual([]);
  });

  it("shows 'Our first cohort is forming' with an Apply link, and no placeholder companies", () => {
    renderPage(<PortfolioPage />);
    expect(screen.getByRole("heading", { level: 1, name: "Our first cohort is forming" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Apply" })).toHaveAttribute("href", "/apply?type=startup");
    expect(screen.queryByText("NeuralCart")).toBeNull();
    expect(screen.queryByText(/12 Countries|24 Companies/)).toBeNull();
  });
});
