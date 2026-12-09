import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { fallbackCohorts, fallbackEcosystem, fallbackOfferings, fallbackPrograms, fallbackStats, tracks } from "./gateway";

describe("static fallback follows the same public rules as the API", () => {
  it("shows no programs, stats or ecosystem names until they are active / verified", () => {
    expect(fallbackPrograms()).toEqual([]);
    expect(fallbackStats()).toEqual([]);
    expect(fallbackEcosystem()).toEqual([]);
  });

  it("hides idea cohorts and shows draft cohorts as upcoming with dates TBA", () => {
    const cohorts = fallbackCohorts();
    expect(cohorts.map((c) => c.id)).toEqual(["c01", "c02"]);
    expect(cohorts.every((c) => c.status === "upcoming" && c.dates_tba && !c.applications_open)).toBe(true);
    expect(fallbackCohorts("open")).toEqual([]);
  });

  it("keeps offerings and tracks", () => {
    expect(fallbackOfferings().length).toBeGreaterThan(5);
    expect(tracks.map((t) => t.id)).toEqual(["gateway", "paid", "portfolio"]);
  });
});

describe("src/data stays in sync with content/data", () => {
  it.each(["programs", "cohorts", "offerings", "stats", "ecosystem", "pillars", "team", "timeline", "portfolio", "dashboard"])("%s.json", (name) => {
    const source = readFileSync(resolve(__dirname, `../../../content/data/${name}.json`), "utf8");
    const copy = readFileSync(resolve(__dirname, `../data/${name}.json`), "utf8");
    expect(JSON.parse(copy)).toEqual(JSON.parse(source));
  });
});
