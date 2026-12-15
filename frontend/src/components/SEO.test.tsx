import { describe, expect, it } from "vitest";
import { waitFor } from "@testing-library/react";
import { renderPage } from "@/test/renderPage";
import SEO from "./SEO";
import en from "@/i18n/en.json";
import ar from "@/i18n/ar.json";

const meta = (name: string, attr = "name") =>
  document.head.querySelector(`meta[${attr}="${name}"]`)?.getAttribute("content");

describe("SEO", () => {
  it("English page title and description", async () => {
    renderPage(<SEO page="vendors" path="/vendors" />);
    await waitFor(() => expect(document.title).toBe("For Vendors | Start Hub Ventures"));
    expect(meta("description")).toContain("Run your startup program");
    expect(meta("og:locale", "property")).toBe("en_US");
  });

  it("Arabic page title, description and locale", async () => {
    renderPage(<SEO page="vendors" path="/vendors" />, { lang: "ar" });
    await waitFor(() => expect(document.title).toBe("للشركات العالمية | Start Hub Ventures"));
    expect(meta("og:locale", "property")).toBe("ar_AR");
  });

  it("canonical follows the current route and a social image is set", async () => {
    renderPage(<SEO page="vendors" />, { route: "/vendors" });
    await waitFor(() =>
      expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute("href")).toMatch(/\/vendors$/),
    );
    expect(meta("og:image", "property")).toMatch(/\/og-image\.png$/);
    expect(meta("robots")).toBeUndefined();
  });

  it("noindex pages tell search engines to skip them", async () => {
    renderPage(<SEO title="Page not found" noindex />);
    await waitFor(() => expect(meta("robots")).toBe("noindex, follow"));
  });

  it("every page has a unique title and description in both languages", () => {
    const pages = ["home", "gateway", "cohorts", "vendors", "network", "solutions", "games", "about", "portfolio", "apply"] as const;
    for (const dict of [en, ar] as unknown as Record<string, { seo: { title: string; description: string } }>[]) {
      const titles = pages.map((p) => dict[p].seo.title);
      const descs = pages.map((p) => dict[p].seo.description);
      expect(new Set(titles).size).toBe(pages.length);
      expect(new Set(descs).size).toBe(pages.length);
      expect(titles.every(Boolean) && descs.every(Boolean)).toBe(true);
    }
  });
});
