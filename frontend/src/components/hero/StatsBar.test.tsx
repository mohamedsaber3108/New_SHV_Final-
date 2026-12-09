import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { StatsBarView, visibleStats } from "./StatsBar";

const stat = (key: string, value: number | null, extra = {}) =>
  ({ key, label: key, value, ...extra }) as never;

describe("StatsBar", () => {
  it("renders nothing when there are no stats", () => {
    const { container } = render(<StatsBarView stats={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("renders nothing when every value is null or zero", () => {
    const { container } = render(<StatsBarView stats={[stat("a", null), stat("b", 0)]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("drops null and zero values but keeps real ones", () => {
    expect(visibleStats([stat("a", null), stat("b", 0), stat("c", 12)]).map((s) => s.key)).toEqual(["c"]);
  });

  it("shows real stats with prefix and suffix", () => {
    render(<StatsBarView stats={[stat("c", 12, { prefix: "$", suffix: "M+", label: "Value" })]} />);
    expect(screen.getByText("Value")).toBeInTheDocument();
    expect(screen.getByLabelText("$12M+")).toBeInTheDocument();
  });
});
