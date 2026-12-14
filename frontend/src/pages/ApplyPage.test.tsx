import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { applicationApi } from "@/services/api";
import { gatewayApi } from "@/services/gateway";
import { renderPage } from "@/test/renderPage";
import { AuthProvider } from "@/contexts/AuthContext";
import ApplyPage from "./ApplyPage";

const renderApply = (route: string, lang: "en" | "ar" = "en") =>
  renderPage(
    <AuthProvider>
      <ApplyPage />
    </AuthProvider>,
    { route, lang },
  );

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(gatewayApi, "offerings").mockResolvedValue([
    { id: "crm", label: "CRM & sales tools", type: "program" },
    { id: "impl-ai-agent", label: "Build an AI agent with us", type: "service" },
  ]);
});
afterEach(() => vi.restoreAllMocks());

describe("ApplyPage tabs", () => {
  it("defaults to the startup form", () => {
    renderApply("/apply");
    expect(screen.getByRole("tab", { name: "Startup", selected: true })).toBeInTheDocument();
    expect(screen.getByText("Startup Name")).toBeInTheDocument();
  });

  it.each([
    ["vendor", "vendor-company"],
    ["partner", "partner-partner_type"],
    ["games", "games-engine"],
  ])("?type=%s opens that form", (type, fieldId) => {
    const { container } = renderApply(`/apply?type=${type}`);
    expect(screen.getByRole("tab", { name: new RegExp(type, "i"), selected: true })).toBeInTheDocument();
    expect(container.querySelector(`#${fieldId}`)).not.toBeNull();
  });

  it("an unknown type falls back to startup", () => {
    renderApply("/apply?type=bogus");
    expect(screen.getByRole("tab", { name: "Startup", selected: true })).toBeInTheDocument();
  });

  it("switching tabs shows the other form", async () => {
    const { container } = renderApply("/apply");
    fireEvent.mouseDown(screen.getByRole("tab", { name: "Vendor" }));
    fireEvent.click(screen.getByRole("tab", { name: "Vendor" }));
    await waitFor(() => expect(container.querySelector("#vendor-company")).not.toBeNull());
  });

  it("renders Arabic labels and tabs", () => {
    renderApply("/apply", "ar");
    expect(screen.getByRole("heading", { level: 1, name: "التقديم" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "ستارت أب" })).toBeInTheDocument();
    expect(screen.getByText("اسم الستارت أب")).toBeInTheDocument();
  });
});

describe("Startup application", () => {
  it("walks all steps and sends the new fields, with offerings instead of looking_for", async () => {
    const submit = vi.spyOn(applicationApi, "submit").mockResolvedValue({} as never);
    renderApply("/apply?type=startup&cohort=c01&track=paid");
    const next = () => fireEvent.click(screen.getByRole("button", { name: /^Next/ }));
    const field = (label: string) => screen.getByText(label).parentElement!.querySelector("input,textarea,select") as HTMLInputElement;

    // 1 Company
    fireEvent.change(field("Startup Name"), { target: { value: "Acme AI" } });
    fireEvent.change(field("One-liner"), { target: { value: "AI for support" } });
    fireEvent.change(screen.getAllByRole("combobox")[1], { target: { value: "Seed" } });
    fireEvent.click(screen.getByRole("button", { name: "AI" }));
    fireEvent.click(screen.getByRole("button", { name: /Search country|Select/ }));
    fireEvent.click(await screen.findByRole("button", { name: "🇪🇬 Egypt" }));
    next();
    // 2 Problem
    fireEvent.change(await screen.findByPlaceholderText("What problem are you solving?"), { target: { value: "Slow support" } });
    fireEvent.change(screen.getByPlaceholderText("How does your product solve this?"), { target: { value: "An agent" } });
    fireEvent.change(screen.getAllByRole("combobox")[0], { target: { value: "SaaS" } });
    next();
    // 3 Team: anonymous visitors must give an email
    fireEvent.change(await screen.findAllByPlaceholderText("Full name").then((l) => l[0]), { target: { value: "Jane" } });
    fireEvent.change(screen.getAllByPlaceholderText("Role (e.g. CEO)")[0], { target: { value: "CEO" } });
    next();
    expect(await screen.findByText("Enter a valid email address.")).toBeInTheDocument();
    fireEvent.change(screen.getByPlaceholderText("name@company.com"), { target: { value: "jane@acme.test" } });
    next();
    // 4 Traction: offerings required
    expect(await screen.findByText("You are applying to cohort c01.")).toBeInTheDocument();
    next();
    expect(await screen.findByText("Select at least one")).toBeInTheDocument();
    fireEvent.click(await screen.findByRole("button", { name: "CRM & sales tools" }));
    fireEvent.change(screen.getByPlaceholderText("e.g. AWS, HubSpot"), { target: { value: "aws, hubspot" } });
    fireEvent.click(screen.getByRole("button", { name: "Arabic" }));
    next();
    // 5 Review + submit
    fireEvent.click(await screen.findByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: "Submit Application" }));
    await waitFor(() => expect(submit).toHaveBeenCalledTimes(1));
    const body = submit.mock.calls[0][0] as Record<string, unknown>;
    expect(body).toMatchObject({
      startup_name: "Acme AI", offerings: ["crm"], track: "paid", cohort: "c01",
      tools_in_use: ["aws", "hubspot"], languages_needed: ["ar"], contact_email: "jane@acme.test", language: "en", hp: "",
    });
    expect(body).not.toHaveProperty("looking_for");
    expect(await screen.findByText("Application Submitted!")).toBeInTheDocument();
    expect(screen.queryByText(/5 business days/)).toBeNull();
  });
});
