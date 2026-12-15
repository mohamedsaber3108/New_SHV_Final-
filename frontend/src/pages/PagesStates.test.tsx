import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";
import { renderPage } from "@/test/renderPage";
import { contentApi, type Article, type SiteEvent } from "@/services/content";
import { gatewayApi } from "@/services/gateway";
import { eventIcs, readingMinutes } from "@/lib/ics";
import PortfolioPage from "./PortfolioPage";
import InsightsPage, { InsightDetail } from "./InsightsPage";
import EventsPage from "./EventsPage";
import AboutPage from "./AboutPage";
import LegalPage from "./LegalPage";
import NotFound from "./NotFound";

afterEach(() => vi.restoreAllMocks());

const never = () => new Promise<never>(() => {});
const article: Article = {
  slug: "first", title: "First note", title_ar: "أول ملاحظة", excerpt: "Hello", excerpt_ar: "", category: "Notes",
  author: "Mona", cover: "", published_at: "2027-01-10T10:00:00Z", featured: false,
  body: `${"word ".repeat(450)}\n\n## A heading\n\n- one\n- two`, body_ar: "",
};
const event: SiteEvent = {
  uuid: "e1", title: "Demo Day", title_ar: "يوم العرض", date: "2999-01-01", location: "Cairo, EG", description: "", description_ar: "",
  registration_url: "", tags: ["pitch"],
};

describe("loading, error and empty states", () => {
  it("Portfolio: loading is a busy status; a failure is an alert with retry, not the empty note", async () => {
    vi.spyOn(contentApi, "portfolio").mockImplementation(never);
    const first = renderPage(<PortfolioPage />);
    expect(screen.getByRole("status")).toHaveAttribute("aria-busy", "true");
    first.unmount();

    const spy = vi.spyOn(contentApi, "portfolio").mockRejectedValueOnce(new Error("down"));
    renderPage(<PortfolioPage />);
    expect(await screen.findByRole("alert")).toHaveTextContent("We could not load the portfolio");
    expect(screen.queryByText("Our first cohort is forming")).toBeNull();
    spy.mockResolvedValue([]);
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByRole("heading", { level: 1, name: "Our first cohort is forming" })).toBeInTheDocument();
  });

  it("Portfolio error in Arabic", async () => {
    vi.spyOn(contentApi, "portfolio").mockRejectedValue(new Error("down"));
    renderPage(<PortfolioPage />, { lang: "ar" });
    expect(await screen.findByRole("alert")).toHaveTextContent("مقدرناش نحمّل المحفظة");
    expect(screen.getByRole("button", { name: "حاول تاني" })).toBeInTheDocument();
  });

  it("Insights: loading, error, and an empty state with one next action", async () => {
    vi.spyOn(contentApi, "articles").mockImplementation(never);
    const first = renderPage(<InsightsPage />);
    expect(screen.getByRole("status")).toHaveAttribute("aria-busy", "true");
    first.unmount();

    vi.spyOn(contentApi, "articles").mockRejectedValue(new Error("down"));
    const second = renderPage(<InsightsPage />);
    expect(await screen.findByRole("alert")).toHaveTextContent("We could not load the articles");
    expect(screen.queryByText("Our first articles are on the way.")).toBeNull();
    second.unmount();

    vi.spyOn(contentApi, "articles").mockResolvedValue([]);
    renderPage(<InsightsPage />);
    expect(await screen.findByText("Our first articles are on the way.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Cohorts" })).toHaveAttribute("href", "/cohorts");
  });

  it("Events: error is an alert; empty keeps the waitlist line with a Cohorts link", async () => {
    vi.spyOn(contentApi, "events").mockRejectedValue(new Error("down"));
    const first = renderPage(<EventsPage />);
    expect(await screen.findByRole("alert")).toHaveTextContent("We could not load the events");
    expect(screen.queryByText(/No upcoming events yet/)).toBeNull();
    first.unmount();

    vi.spyOn(contentApi, "events").mockResolvedValue([]);
    renderPage(<EventsPage />);
    expect(await screen.findByText(/No upcoming events yet/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Cohorts" })).toHaveAttribute("href", "/cohorts");
  });

  it("About: a failed team request shows an error, not a missing section", async () => {
    vi.spyOn(gatewayApi, "stats").mockResolvedValue([]);
    vi.spyOn(gatewayApi, "ecosystem").mockResolvedValue([]);
    vi.spyOn(contentApi, "team").mockRejectedValue(new Error("down"));
    vi.spyOn(contentApi, "timeline").mockResolvedValue([]);
    renderPage(<AboutPage />);
    expect(await screen.findByRole("alert")).toHaveTextContent("We could not load this section");
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  });
});

describe("Insights details", () => {
  it("shows reading time from the body, Arabic dates, and Article JSON-LD from real fields", async () => {
    vi.spyOn(contentApi, "articles").mockResolvedValue([article]);
    const first = renderPage(<InsightsPage />, { lang: "ar" });
    expect(await screen.findByText(/قراءة .* دقيقة/)).toBeInTheDocument();
    expect(screen.getByText(/٢٠٢٧/)).toBeInTheDocument();
    first.unmount();

    vi.spyOn(contentApi, "article").mockResolvedValue(article);
    renderPage(
      <Routes>
        <Route path="/insights/:slug" element={<InsightDetail />} />
      </Routes>,
      { route: "/insights/first" },
    );
    expect(await screen.findByRole("heading", { level: 2, name: "A heading" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByRole("link", { name: /Back to Insights/ })).toHaveAttribute("href", "/insights");
    await waitFor(() => {
      const ld = document.head.querySelector('script[type="application/ld+json"]');
      expect(ld).not.toBeNull();
      const data = JSON.parse(ld!.textContent ?? "");
      expect(data).toMatchObject({ "@type": "Article", headline: "First note", datePublished: article.published_at, author: { name: "Mona" } });
      expect(data.image).toBeUndefined();
    });
  });

  it("readingMinutes is 0 without a body", () => {
    expect(readingMinutes("")).toBe(0);
    expect(readingMinutes("one two")).toBe(1);
  });
});

describe("Events details", () => {
  it("offers Add to calendar for upcoming events only, with Arabic title and tags", async () => {
    vi.spyOn(contentApi, "events").mockResolvedValue([event, { ...event, uuid: "e2", title: "Old", title_ar: "", date: "2000-01-01" }]);
    renderPage(<EventsPage />, { lang: "ar" });
    expect(await screen.findByText("يوم العرض")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "ضيف للتقويم" })).toHaveLength(1);
    expect(screen.getAllByText("pitch").length).toBeGreaterThan(0);
  });

  it("builds an all-day .ics from real fields only", () => {
    const ics = eventIcs(event, "Demo Day", "");
    expect(ics).toContain("DTSTART;VALUE=DATE:29990101");
    expect(ics).toContain("DTEND;VALUE=DATE:29990102");
    expect(ics).toContain("LOCATION:Cairo\\, EG");
    expect(ics).not.toContain("DESCRIPTION");
    expect(ics).not.toContain("URL:");
  });
});

describe("Legal and 404", () => {
  it("Legal keeps the placeholder text, one h1, and links to the other page", () => {
    renderPage(<LegalPage kind="terms" />);
    expect(screen.getByRole("heading", { level: 1, name: "Terms" })).toBeInTheDocument();
    expect(screen.getByText("This page is being prepared. The full text will be published here.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Privacy" })).toHaveAttribute("href", "/privacy");
  });

  it("404 offers Home, Gateway, Cohorts and Apply, in Arabic too", () => {
    renderPage(<NotFound />, { lang: "ar" });
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    const hrefs = screen.getAllByRole("link").map((a) => a.getAttribute("href"));
    expect(hrefs).toEqual(["/", "/gateway", "/cohorts", "/apply"]);
  });
});
