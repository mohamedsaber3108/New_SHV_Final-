import { afterEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import { gatewayApi } from "@/services/gateway";
import { renderPage } from "@/test/renderPage";
import AboutPage from "./AboutPage";

afterEach(() => vi.restoreAllMocks());

describe("AboutPage", () => {
  it("shows the new model and drops every unconfirmed claim", () => {
    vi.spyOn(gatewayApi, "stats").mockResolvedValue([]);
    vi.spyOn(gatewayApi, "ecosystem").mockResolvedValue([]);
    const { container } = renderPage(<AboutPage />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Close the gap between global technology");
    expect(screen.getByRole("heading", { name: "Gateway → Implementation → Cohorts → Portfolio" })).toBeInTheDocument();
    const text = container.textContent ?? "";
    expect(text).not.toMatch(/John Carter|Sarah Al-Hassan|Marcus Webb|Layla Ibrahim/);
    expect(text).not.toMatch(/The Story So Far|Our Leadership/);
    expect(text).not.toMatch(/USAM|RAISE|Flowly|\$50M|24 portfolio/);
    expect(screen.queryByText("Ecosystem")).toBeNull();
  });

  it("shows ecosystem names only for entries the API returns as active", async () => {
    vi.spyOn(gatewayApi, "stats").mockResolvedValue([]);
    vi.spyOn(gatewayApi, "ecosystem").mockResolvedValue([{ name: "Acme Hub", type: "event", logo: "", url: "" }]);
    renderPage(<AboutPage />);
    expect(await screen.findByText("Acme Hub")).toBeInTheDocument();
  });
});
