import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { I18nProvider } from "@/i18n";
import { leadsApi } from "@/services/gateway";
import LeadForm from "./LeadForm";
import { leadSchemas, toPayload } from "./leadSchemas";

const renderForm = (props: React.ComponentProps<typeof LeadForm>, lang: "en" | "ar" = "en") =>
  render(
    <MemoryRouter initialEntries={["/vendors"]}>
      <I18nProvider initialLang={lang}>
        <LeadForm {...props} />
      </I18nProvider>
    </MemoryRouter>,
  );

const type = (label: string | RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

afterEach(() => vi.restoreAllMocks());

describe("lead schemas", () => {
  const vendor = {
    name: "Sara", email: "sara@acme.test", company: "Acme", website: "https://acme.test",
    product_category: "cloud", has_startup_program: false, mena_presence: true, interest: "channel",
  };

  it("accepts a complete vendor lead", () => {
    expect(leadSchemas.vendor.safeParse(vendor).success).toBe(true);
  });

  it("requires the program link only when a startup program exists", () => {
    const bad = leadSchemas.vendor.safeParse({ ...vendor, has_startup_program: true });
    expect(bad.success).toBe(false);
    expect(leadSchemas.vendor.safeParse({ ...vendor, has_startup_program: true, startup_program_url: "https://x.test/p" }).success).toBe(true);
  });

  it("rejects a bad email, a non-URL website and a zero team size", () => {
    expect(leadSchemas.vendor.safeParse({ ...vendor, email: "nope" }).success).toBe(false);
    expect(leadSchemas.vendor.safeParse({ ...vendor, website: "acme" }).success).toBe(false);
    const partner = { name: "O", email: "o@p.test", company: "P", country: "Egypt", partner_type: "advisor", team_size: 0 };
    expect(leadSchemas.partner.safeParse(partner).success).toBe(false);
    expect(leadSchemas.partner.safeParse({ ...partner, team_size: "4" }).success).toBe(true);
  });

  it("waitlist needs only a name and an email", () => {
    expect(leadSchemas.waitlist.safeParse({ name: "Ali", email: "ali@w.test" }).success).toBe(true);
  });

  it("splits certifications into a list for the API", () => {
    const body = toPayload("partner", { certifications: "aws, gcp ,," }, { source_path: "/network", language: "en", hp: "" });
    expect(body.certifications).toEqual(["aws", "gcp"]);
    expect(body.type).toBe("partner");
  });
});

describe("LeadForm", () => {
  it("shows inline, translated errors and does not call the API when invalid", async () => {
    const create = vi.spyOn(leadsApi, "create");
    renderForm({ type: "waitlist" });
    fireEvent.click(screen.getByRole("button", { name: "Join the waitlist" }));
    expect(await screen.findAllByText("This field is required.")).toHaveLength(2);
    expect(create).not.toHaveBeenCalled();
  });

  it("shows Arabic error text in Arabic", async () => {
    renderForm({ type: "waitlist" }, "ar");
    fireEvent.click(screen.getByRole("button", { name: "انضم لقائمة الانتظار" }));
    expect((await screen.findAllByText("الحقل ده مطلوب.")).length).toBe(2);
  });

  it("sends the lead with type, hidden values, language and source path", async () => {
    const create = vi.spyOn(leadsApi, "create").mockResolvedValue({ ok: true });
    renderForm({ type: "waitlist", hidden: { cohort: "c01" } });
    type("Your name", "Ali");
    type("Work email", "ali@w.test");
    fireEvent.click(screen.getByRole("button", { name: "Join the waitlist" }));
    await waitFor(() => expect(create).toHaveBeenCalledTimes(1));
    expect(create.mock.calls[0][0]).toMatchObject({
      type: "waitlist", name: "Ali", email: "ali@w.test", cohort: "c01", language: "en", source_path: "/vendors", hp: "",
    });
    expect(await screen.findByRole("status")).toHaveTextContent("You are on the waitlist.");
  });

  it("puts server field errors next to the field", async () => {
    vi.spyOn(leadsApi, "create").mockResolvedValue({ ok: false, fieldErrors: { email: ["Enter a valid email address."] } });
    renderForm({ type: "waitlist" });
    type("Your name", "Ali");
    type("Work email", "ali@w.test");
    fireEvent.click(screen.getByRole("button", { name: "Join the waitlist" }));
    expect(await screen.findByText("Enter a valid email address.")).toBeInTheDocument();
    expect(screen.getByLabelText("Work email")).toHaveAttribute("aria-invalid", "true");
  });

  it("explains a throttled request", async () => {
    vi.spyOn(leadsApi, "create").mockResolvedValue({ ok: false, failure: "throttled" });
    renderForm({ type: "waitlist" });
    type("Your name", "Ali");
    type("Work email", "ali@w.test");
    fireEvent.click(screen.getByRole("button", { name: "Join the waitlist" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Too many requests");
  });

  it("only shows the program link field when the checkbox is on", () => {
    renderForm({ type: "vendor" });
    expect(screen.queryByLabelText("Startup program link")).toBeNull();
    fireEvent.click(screen.getByLabelText("We already run a startup program"));
    expect(screen.getByLabelText("Startup program link")).toBeInTheDocument();
  });
});
