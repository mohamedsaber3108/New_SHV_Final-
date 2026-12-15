import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import CustomCursor from "./CustomCursor";
import { cursorStateFor } from "@/lib/cursorState";

const dom = (html: string) => {
  document.body.innerHTML = html;
  return (sel: string) => document.querySelector(sel);
};

describe("cursorStateFor", () => {
  it("maps elements to cursor states", () => {
    const $ = dom(`
      <p id="p">text</p>
      <a id="a" href="/x"><span id="in-a">x</span></a>
      <button id="b">b</button>
      <button id="dis" disabled>d</button>
      <input id="i" />
      <input id="cb" type="checkbox" />
      <div class="card-lift" id="card" data-cursor-label="Open"><a id="link-in-card" href="/y">y</a></div>
      <a href="/z" id="card-link"><div class="card-lift" id="card-in-link">c</div></a>
      <div id="busy" aria-busy="true"><span id="in-busy">.</span></div>
      <div data-cursor="drag" id="drag">d</div>
    `);
    expect(cursorStateFor($("#p")).state).toBe("default");
    expect(cursorStateFor($("#in-a")).state).toBe("link");
    expect(cursorStateFor($("#b")).state).toBe("button");
    expect(cursorStateFor($("#dis")).state).toBe("disabled");
    expect(cursorStateFor($("#i")).state).toBe("text");
    expect(cursorStateFor($("#cb")).state).toBe("button");
    expect(cursorStateFor($("#card"))).toEqual({ state: "card", label: "Open" });
    expect(cursorStateFor($("#link-in-card")).state).toBe("link");
    expect(cursorStateFor($("#card-in-link")).state).toBe("card");
    expect(cursorStateFor($("#in-busy")).state).toBe("busy");
    expect(cursorStateFor($("#drag"))).toEqual({ state: "drag", label: "↔" });
  });
});

describe("CustomCursor", () => {
  it("renders nothing on touch or coarse pointers (jsdom has no fine pointer)", () => {
    const { container } = render(<CustomCursor />);
    expect(container.firstChild).toBeNull();
    expect(document.documentElement.classList.contains("shv-cursor")).toBe(false);
  });
});
