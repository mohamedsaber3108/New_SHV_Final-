import { describe, expect, it } from "vitest";
import { fireEvent, screen, within } from "@testing-library/react";
import { renderPage } from "@/test/renderPage";
import Navbar from "./Navbar";
import Footer from "./Footer";

describe("Navbar", () => {
  it("desktop: five sections, a More menu and Apply", () => {
    renderPage(<Navbar />);
    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    for (const [name, href] of [
      ["Gateway", "/gateway"], ["Cohorts", "/cohorts"], ["Vendors", "/vendors"], ["Network", "/network"], ["Solutions", "/solutions"],
    ]) {
      expect(within(nav).getAllByRole("link", { name })[0]).toHaveAttribute("href", href);
    }
    expect(within(nav).getByRole("button", { name: /More/ })).toBeInTheDocument();
    expect(within(nav).getAllByRole("link", { name: "Apply" })[0]).toHaveAttribute("href", "/apply");
  });

  it("the More menu holds Portfolio, Games, About, Insights, Events and Invest", async () => {
    renderPage(<Navbar />);
    const trigger = screen.getByRole("button", { name: /More/ });
    fireEvent.pointerDown(trigger, { button: 0, ctrlKey: false, pointerType: "mouse" });
    fireEvent.keyDown(trigger, { key: "Enter" });
    const menu = await screen.findByRole("menu");
    for (const [name, href] of [
      ["Portfolio", "/portfolio"], ["Games", "/games"], ["About", "/about"], ["Insights", "/insights"], ["Events", "/events"], ["Invest", "/invest"],
    ]) {
      expect(within(menu).getByRole("menuitem", { name })).toHaveAttribute("href", href);
    }
  });

  it("mobile: the menu button opens a dialog sheet with every link, and Escape closes it", async () => {
    renderPage(<Navbar />);
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    const sheet = await screen.findByRole("dialog");
    for (const name of ["Gateway", "Cohorts", "Vendors", "Network", "Solutions", "Portfolio", "Games", "About", "Insights", "Events", "Invest"]) {
      expect(within(sheet).getByRole("link", { name })).toBeInTheDocument();
    }
    fireEvent.keyDown(sheet, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("Arabic: labels switch and the sheet opens from the left", async () => {
    renderPage(<Navbar />, { lang: "ar" });
    expect(screen.getAllByRole("link", { name: "البوابة" }).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole("button", { name: "افتح القائمة" }));
    expect((await screen.findByRole("dialog")).className).toContain("left-0");
  });
});

describe("Footer", () => {
  it("lists the same sections, legal links and a language switcher", () => {
    renderPage(<Footer />);
    for (const name of ["Gateway", "Cohorts", "Vendors", "Network", "Solutions", "Portfolio", "Games", "About"]) {
      expect(screen.getByRole("link", { name })).toBeInTheDocument();
    }
    expect(screen.getByRole("link", { name: "Terms" })).toHaveAttribute("href", "/terms");
    expect(screen.getByRole("link", { name: "Privacy" })).toHaveAttribute("href", "/privacy");
    expect(screen.getByRole("button", { name: /Language/ })).toBeInTheDocument();
    expect(screen.queryByText(/Venture Studio|Venture Lab/)).toBeNull();
  });
});
