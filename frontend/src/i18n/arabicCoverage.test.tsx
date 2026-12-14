/**
 * R10.3: navbar, footer, Home hero, Gateway, Cohorts and the Apply forms must be in Arabic.
 * This renders each in Arabic and fails on any visible text that is English-only.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import { AuthProvider } from "@/contexts/AuthContext";
import { gatewayApi, fallbackCohorts, fallbackOfferings } from "@/services/gateway";
import { renderPage } from "@/test/renderPage";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HeroContent from "@/components/hero/HeroContent";
import GatewayPage from "@/pages/GatewayPage";
import CohortsPage from "@/pages/CohortsPage";
import ApplyPage from "@/pages/ApplyPage";
import VendorsPage from "@/pages/VendorsPage";
import NetworkPage from "@/pages/NetworkPage";
import SolutionsPage from "@/pages/SolutionsPage";
import GamesPage from "@/pages/GamesPage";
import AboutPage from "@/pages/AboutPage";
import HomePage from "@/pages/HomePage";
import LoginPage from "@/pages/LoginPage";
import SignupPage from "@/pages/SignupPage";
import NotFound from "@/pages/NotFound";

vi.mock("@/components/hero/HeroGlobe", () => ({ default: () => null }));

// Names that stay Latin on purpose: the brand, standard tech terms and proper nouns.
const ALLOWED = [/^SHV$/, /^SHV (Games|Solutions|Studio)$/, /^Start Hub Ventures/, /^SHV · /, /^(Pre-Seed|Seed|Pre-Series A|Series A)$/, /^[A-Z][A-Za-z]*$/, /^(EN|AR|FR)$/, /^c\d+$/, /^https?:/, /@/, /^©/, /^\d/, /^Cohort \d+/, /^Leave this field empty$/];

const englishOnly = (container: HTMLElement) => {
  const bad: string[] = [];
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement;
    if (!el || ["SCRIPT", "STYLE"].includes(el.tagName) || el.closest("[aria-hidden='true']")) continue;
    const text = (n.textContent ?? "").replace(/\s+/g, " ").trim();
    if (!text || /[\u0600-\u06FF]/.test(text) || !/[A-Za-z]{2,}/.test(text)) continue;
    if (ALLOWED.some((re) => re.test(text))) continue;
    bad.push(text);
  }
  return bad;
};

const attrs = (container: HTMLElement) =>
  [...container.querySelectorAll("[placeholder],[aria-label]")]
    .flatMap((el) => [el.getAttribute("placeholder"), el.getAttribute("aria-label")])
    .filter((v): v is string => !!v && !/[\u0600-\u06FF]/.test(v) && /[A-Za-z]{2,}/.test(v))
    .filter((v) => !ALLOWED.some((re) => re.test(v)) && !/SHV|Start Hub|name@company|your@email/.test(v));

afterEach(() => vi.restoreAllMocks());

describe("Arabic coverage", () => {
  it("navbar", () => {
    const { container } = renderPage(<Navbar />, { lang: "ar" });
    expect(englishOnly(container)).toEqual([]);
    expect(attrs(container)).toEqual([]);
  });

  it("footer", () => {
    const { container } = renderPage(<Footer />, { lang: "ar" });
    expect(englishOnly(container)).toEqual([]);
  });

  it("home hero", () => {
    const { container } = renderPage(<HeroContent />, { lang: "ar" });
    expect(englishOnly(container)).toEqual([]);
  });

  it("gateway", async () => {
    vi.spyOn(gatewayApi, "programs").mockResolvedValue([]);
    const { container } = renderPage(<GatewayPage />, { lang: "ar" });
    await screen.findByText("البرامج هتتعلن قريب");
    expect(englishOnly(container)).toEqual([]);
  });

  it("cohorts", async () => {
    vi.spyOn(gatewayApi, "cohorts").mockResolvedValue(fallbackCohorts());
    const { container } = renderPage(<CohortsPage />, { lang: "ar" });
    await screen.findByText("الذكاء الاصطناعي لعمليات خدمة العملاء");
    expect(englishOnly(container)).toEqual([]);
  });

  it.each([
    ["vendors", VendorsPage],
    ["network", NetworkPage],
    ["solutions", SolutionsPage],
    ["games", GamesPage],
    ["about", AboutPage],
    ["home", HomePage],
    ["login", () => <AuthProvider><LoginPage /></AuthProvider>],
    ["signup", () => <AuthProvider><SignupPage /></AuthProvider>],
    ["404", NotFound],
  ] as const)("%s page", async (_name, Page) => {
    vi.spyOn(gatewayApi, "cohorts").mockResolvedValue(fallbackCohorts());
    vi.spyOn(gatewayApi, "stats").mockResolvedValue([]);
    vi.spyOn(gatewayApi, "ecosystem").mockResolvedValue([]);
    const { container } = renderPage(<Page />, { lang: "ar" });
    await new Promise((r) => setTimeout(r, 50));
    expect(englishOnly(container)).toEqual([]);
  });

  it.each(["startup", "vendor", "partner", "games"])("apply: %s form", async (type) => {
    vi.spyOn(gatewayApi, "offerings").mockResolvedValue(fallbackOfferings());
    const { container } = renderPage(
      <AuthProvider>
        <ApplyPage />
      </AuthProvider>,
      { lang: "ar", route: `/apply?type=${type}` },
    );
    expect(englishOnly(container)).toEqual([]);
    expect(attrs(container)).toEqual([]);
  });
});
