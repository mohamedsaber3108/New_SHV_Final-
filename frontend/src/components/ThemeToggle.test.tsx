import { afterEach, describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import ThemeToggle from "@/components/ThemeToggle";
import { renderPage } from "@/test/renderPage";

afterEach(() => {
  localStorage.clear();
  document.documentElement.classList.remove("light");
});

describe("ThemeToggle", () => {
  it("starts dark, then applies the saved light theme after mount", async () => {
    localStorage.setItem("theme", "light");
    renderPage(<ThemeToggle />);
    expect(await screen.findByRole("button", { name: /dark/i })).toBeInTheDocument();
    expect(document.documentElement.classList.contains("light")).toBe(true);
    expect(localStorage.getItem("theme")).toBe("light");
  });

  it("keeps a first-time visitor on dark and saves it", () => {
    renderPage(<ThemeToggle />);
    expect(document.documentElement.classList.contains("light")).toBe(false);
    expect(localStorage.getItem("theme")).toBe("dark");
  });
});
