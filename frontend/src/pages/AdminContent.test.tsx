/** Pages whose content now comes only from the admin. Empty API = no invented content. */
import { afterEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";
import { contentApi } from "@/services/content";
import { gatewayApi } from "@/services/gateway";
import { renderPage } from "@/test/renderPage";
import InsightsPage, { InsightDetail } from "./InsightsPage";
import EventsPage from "./EventsPage";
import AboutPage from "./AboutPage";

afterEach(() => vi.restoreAllMocks());

const article = {
  slug: "first", title: "First note", title_ar: "أول ملاحظة", excerpt: "Hello", excerpt_ar: "", category: "Notes",
  author: "SHV", cover: "", published_at: "2027-01-10T10:00:00Z", featured: false, body: "Para one.\n\nPara two.", body_ar: "",
};

describe("Insights", () => {
  it("empty state when nothing is published (old placeholder articles are gone)", async () => {
    vi.spyOn(contentApi, "articles").mockResolvedValue([]);
    const { container } = renderPage(<InsightsPage />);
    expect(await screen.findByText("Our first articles are on the way.")).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/John Carter|RAISE|Flowly|Venture Studio/);
  });

  it("lists published articles and links to the article", async () => {
    vi.spyOn(contentApi, "articles").mockResolvedValue([article]);
    renderPage(<InsightsPage />);
    expect(await screen.findByRole("link", { name: "First note" })).toHaveAttribute("href", "/insights/first");
  });

  it("article page splits paragraphs and uses Arabic title when filled", async () => {
    vi.spyOn(contentApi, "article").mockResolvedValue(article);
    renderPage(
      <Routes>
        <Route path="/insights/:slug" element={<InsightDetail />} />
      </Routes>,
      { route: "/insights/first", lang: "ar" },
    );
    expect(await screen.findByRole("heading", { level: 1, name: "أول ملاحظة" })).toBeInTheDocument();
    expect(screen.getByText("Para one.")).toBeInTheDocument();
    expect(screen.getByText("Para two.")).toBeInTheDocument();
  });
});

describe("Events", () => {
  it("empty state when nothing is published (old placeholder events are gone)", async () => {
    vi.spyOn(contentApi, "events").mockResolvedValue([]);
    const { container } = renderPage(<EventsPage />);
    expect(await screen.findByText(/No upcoming events yet/)).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/RAISE|GITEX|LEAP|Web Summit/);
  });

  it("splits upcoming and past and shows the registration link", async () => {
    vi.spyOn(contentApi, "events").mockResolvedValue([
      { uuid: "1", title: "Demo Day", title_ar: "", date: "2999-01-01", location: "Cairo", description: "", description_ar: "", registration_url: "https://example.org/r", tags: [] },
      { uuid: "2", title: "Old meetup", title_ar: "", date: "2000-01-01", location: "", description: "", description_ar: "", registration_url: "", tags: [] },
    ]);
    renderPage(<EventsPage />);
    expect(await screen.findByText("Demo Day")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Past events" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Register/ })).toHaveAttribute("href", "https://example.org/r");
  });
});

describe("About", () => {
  it("shows team and timeline only when published in the admin", async () => {
    vi.spyOn(gatewayApi, "stats").mockResolvedValue([]);
    vi.spyOn(gatewayApi, "ecosystem").mockResolvedValue([]);
    vi.spyOn(contentApi, "team").mockResolvedValue([
      { name: "Mona Ali", name_ar: "", role: "CEO", role_ar: "", bio: "", bio_ar: "", photo: "", linkedin: "" },
    ]);
    vi.spyOn(contentApi, "timeline").mockResolvedValue([{ year: "2026", title: "SHV relaunch", title_ar: "", body: "", body_ar: "" }]);
    renderPage(<AboutPage />);
    expect(await screen.findByText("Mona Ali")).toBeInTheDocument();
    expect(await screen.findByText("SHV relaunch")).toBeInTheDocument();
  });
});
