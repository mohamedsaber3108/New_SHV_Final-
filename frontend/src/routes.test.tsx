import { afterEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import { AnimatedRoutes } from "@/App";
import { AuthProvider } from "@/contexts/AuthContext";
import { contentApi } from "@/services/content";
import { gatewayApi } from "@/services/gateway";
import { renderPage } from "@/test/renderPage";

vi.mock("@/components/hero/HeroGlobe", () => ({ default: () => null }));

const at = (route: string) =>
  renderPage(
    <AuthProvider>
      <AnimatedRoutes />
    </AuthProvider>,
    { route },
  );

afterEach(() => vi.restoreAllMocks());

describe("routing", () => {
  it("/programs redirects to /cohorts", async () => {
    vi.spyOn(gatewayApi, "cohorts").mockResolvedValue([]);
    at("/programs");
    expect(await screen.findByRole("heading", { level: 1, name: /Two themed cohorts a year/ })).toBeInTheDocument();
  });

  it("/ecosystem redirects to /network", async () => {
    at("/ecosystem");
    expect(await screen.findByRole("heading", { level: 1, name: /One agreement with SHV/ })).toBeInTheDocument();
  });

  it("existing routes still resolve", async () => {
    vi.spyOn(gatewayApi, "stats").mockResolvedValue([]);
    // An empty published list shows the first-cohort note (a failed request now shows an error instead).
    vi.spyOn(contentApi, "portfolio").mockResolvedValue([]);
    for (const [route, heading] of [
      ["/portfolio", /first cohort is forming/],
      ["/terms", /Terms/],
      ["/gateway", /One application/],
      ["/vendors", /One partner for MENA/],
    ] as const) {
      const { unmount } = at(route);
      expect(await screen.findByRole("heading", { level: 1, name: heading })).toBeInTheDocument();
      unmount();
    }
  });
});
