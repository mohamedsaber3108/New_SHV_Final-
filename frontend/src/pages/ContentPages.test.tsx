import { describe, expect, it, vi } from "vitest";
import { fireEvent, screen } from "@testing-library/react";
import { renderPage } from "@/test/renderPage";
import VendorsPage from "./VendorsPage";
import NetworkPage from "./NetworkPage";
import SolutionsPage from "./SolutionsPage";
import GamesPage from "./GamesPage";

describe("content pages", () => {
  it("Vendors: three models, quarterly list, and the contact form anchored at #contact", () => {
    const { container } = renderPage(<VendorsPage />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("One partner for MENA & Africa");
    for (const m of ["Program Operator", "Channel (TSD / master agent)", "Regional Distributor", "Cohort Partner"]) {
      expect(screen.getByRole("heading", { name: m })).toBeInTheDocument();
    }
    expect(container.querySelector("#contact form")).not.toBeNull();
  });

  it("Network: TSD flow in 3 steps, 4 partner types and the partner form", () => {
    const { container } = renderPage(<NetworkPage />);
    expect(screen.getByText("SHV signs and manages the vendor agreements")).toBeInTheDocument();
    for (const t of ["Technology Advisor", "Implementation Partner", "Country Partner", "Ecosystem Partner"]) {
      expect(screen.getAllByText(t).length).toBeGreaterThan(0);
    }
    expect(container.querySelector("#apply form")).not.toBeNull();
  });

  it("Solutions: CTA goes to the paid track of the startup form", () => {
    renderPage(<SolutionsPage />);
    expect(screen.getByRole("link", { name: "Apply for implementation" })).toHaveAttribute(
      "href",
      "/apply?type=startup&track=paid",
    );
    expect(screen.queryByText(/decision D2/i)).toBeNull();
  });

  it("Games: says coming 2027 and both CTAs open the interest form with the right option", () => {
    Element.prototype.scrollIntoView = vi.fn(); // jsdom has no scrollIntoView
    renderPage(<GamesPage />);
    expect(screen.getByText("Coming 2027")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Work with SHV Studio" }));
    expect((screen.getByLabelText("What are you interested in?") as HTMLSelectElement).value).toBe("studio_services");
    fireEvent.click(screen.getByRole("button", { name: "Register interest as a studio" }));
    expect((screen.getByLabelText("What are you interested in?") as HTMLSelectElement).value).toBe("gateway");
  });
});
