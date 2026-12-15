import { afterEach, describe, expect, it, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import { renderPage } from "@/test/renderPage";
import { applicationApi } from "@/services/api";
import DashboardApplication from "./DashboardApplication";
import StatusTimeline from "./StatusTimeline";

afterEach(() => vi.restoreAllMocks());

const mine = (impl: () => Promise<unknown>) => vi.spyOn(applicationApi, "getMine").mockImplementation(impl as never);
const app = (status: string) => ({ startup_name: "Acme AI", status, created_at: "2027-01-05T10:00:00Z", updated_at: "2027-02-10T10:00:00Z", admin_notes: "" });

const stageNames = (list: HTMLElement) => within(list).getAllByRole("listitem");
const current = (list: HTMLElement) => stageNames(list).filter((li) => li.getAttribute("aria-current") === "step");

describe("StatusTimeline", () => {
  it.each([
    ["submitted", 0, "Submitted"],
    ["under_review", 1, "Under review"],
    ["interview", 2, "Interview"],
    ["accepted", 3, "Accepted"],
  ])("marks %s as the current stage", (status, idx, label) => {
    renderPage(<StatusTimeline status={status} />);
    const list = screen.getByRole("list", { name: "Application progress" });
    expect(stageNames(list)).toHaveLength(4);
    const cur = current(list);
    expect(cur).toHaveLength(1);
    expect(cur[0]).toBe(stageNames(list)[idx]);
    expect(cur[0]).toHaveTextContent(label);
    expect(cur[0]).toHaveTextContent("current stage");
  });

  it("shows declined as a final, kindly worded stage and claims no middle stages", () => {
    renderPage(<StatusTimeline status="declined" />);
    const list = screen.getByRole("list", { name: "Application progress" });
    expect(stageNames(list)).toHaveLength(2);
    expect(current(list)[0]).toHaveTextContent("Declined");
    expect(list).toHaveTextContent("You are welcome to apply again later");
    expect(list).not.toHaveTextContent("Under review");
  });

  it("invents no dates when the API returned none", () => {
    renderPage(<StatusTimeline status="interview" />);
    expect(screen.queryByText(/20\d\d/)).not.toBeInTheDocument();
  });

  it("dates each reached stage from status_history and leaves later stages undated", () => {
    const history = [
      { status: "submitted", changed_at: "2027-01-05T10:00:00Z" },
      { status: "under_review", changed_at: "2027-01-20T10:00:00Z" },
    ];
    renderPage(<StatusTimeline status="under_review" history={history} />);
    const items = stageNames(screen.getByRole("list", { name: "Application progress" }));
    expect(items[0]).toHaveTextContent("5 Jan 2027");
    expect(items[1]).toHaveTextContent("20 Jan 2027");
    expect(items[2]).not.toHaveTextContent("2027");
  });

  it("declined shows only the middle stages the history proves", () => {
    const history = [
      { status: "submitted", changed_at: "2027-01-05T10:00:00Z" },
      { status: "under_review", changed_at: "2027-01-20T10:00:00Z" },
      { status: "declined", changed_at: "2027-02-01T10:00:00Z" },
    ];
    renderPage(<StatusTimeline status="declined" history={history} />);
    const items = stageNames(screen.getByRole("list", { name: "Application progress" }));
    expect(items.map((li) => li.textContent?.split(" — ")[0])).toEqual([
      expect.stringContaining("Submitted"),
      expect.stringContaining("Under review"),
      expect.stringContaining("Declined"),
    ]);
    expect(items[2]).toHaveTextContent("1 Feb 2027");
    expect(items).toHaveLength(3);
  });

  it("puts created_at on Submitted and updated_at only as 'Last updated'", () => {
    renderPage(<StatusTimeline status="interview" createdAt="2027-01-05T10:00:00Z" updatedAt="2027-02-10T10:00:00Z" />);
    const items = stageNames(screen.getByRole("list", { name: "Application progress" }));
    expect(items[0]).toHaveTextContent("5 Jan 2027");
    expect(items[2]).not.toHaveTextContent("2027");
    expect(screen.getByText("Last updated 10 Feb 2027")).toBeInTheDocument();
  });
});

describe("DashboardApplication states", () => {
  it("shows a loading status first", () => {
    mine(() => new Promise(() => {}));
    renderPage(<DashboardApplication />);
    expect(screen.getByRole("status")).toHaveAttribute("aria-busy", "true");
  });

  it("404 is the empty state", async () => {
    mine(() => Promise.reject({ response: { status: 404 } }));
    renderPage(<DashboardApplication />);
    expect(await screen.findByText("No application yet")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Apply" })).toHaveAttribute("href", "/apply?type=startup");
  });

  it("any other failure is an error with retry, never the empty state", async () => {
    const spy = mine(() => Promise.reject({ response: { status: 500 } }));
    renderPage(<DashboardApplication />);
    expect(await screen.findByRole("alert")).toHaveTextContent("We could not load your application");
    expect(screen.queryByText("No application yet")).not.toBeInTheDocument();
    spy.mockResolvedValue({ data: { data: app("interview") } } as never);
    screen.getByRole("button", { name: "Try again" }).click();
    const list = await screen.findByRole("list", { name: "Application progress" });
    expect(current(list)[0]).toHaveTextContent("Interview");
  });

  it("renders the timeline in Arabic", async () => {
    mine(() => Promise.resolve({ data: { data: app("declined") } }));
    renderPage(<DashboardApplication />, { lang: "ar" });
    const list = await screen.findByRole("list", { name: "مراحل طلبك" });
    expect(current(list)[0]).toHaveTextContent("المرحلة الحالية");
    expect(list).toHaveTextContent("وتقدر تقدم تاني بعدين");
  });
});
