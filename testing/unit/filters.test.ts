import { describe, expect, it } from "vitest";
import { applyFilters, buildFilterOptions, parseFilters } from "@/lib/filters";
import { SAMPLE_FACTS, makeFact } from "./fixtures";

const none = { year: "", productLine: "", country: "", status: "" };

describe("parseFilters", () => {
  it("defaults to empty values and takes the first of repeated params", () => {
    expect(parseFilters({})).toEqual(none);
    expect(parseFilters({ year: ["2023", "2024"], country: " Japan " })).toEqual({
      ...none,
      year: "2023",
      country: "Japan",
    });
  });
});

describe("applyFilters", () => {
  it("returns everything when no filter is set", () => {
    expect(applyFilters(SAMPLE_FACTS, none)).toHaveLength(SAMPLE_FACTS.length);
  });

  it("filters by year", () => {
    const result = applyFilters(SAMPLE_FACTS, { ...none, year: "2024" });
    expect(result.map((f) => f.orderNumber)).toEqual([1003]);
  });

  it("combines filters with AND", () => {
    const result = applyFilters(SAMPLE_FACTS, {
      year: "2023",
      productLine: "Gadgets",
      country: "Japan",
      status: "Shipped",
    });
    expect(result.map((f) => f.orderNumber)).toEqual([1002]);
  });

  it("returns an empty list for a value that matches nothing", () => {
    expect(applyFilters(SAMPLE_FACTS, { ...none, status: "Disputed" })).toEqual([]);
  });

  it("matches padded source values such as 'Norway  '", () => {
    const facts = [makeFact({ country: "Norway  " })];
    expect(applyFilters(facts, { ...none, country: "Norway" })).toHaveLength(1);
  });
});

describe("buildFilterOptions", () => {
  it("lists unique, sorted, trimmed values", () => {
    const options = buildFilterOptions([...SAMPLE_FACTS, makeFact({ country: "Japan  " })]);
    expect(options.years).toEqual(["2023", "2024"]);
    expect(options.countries).toEqual(["France", "Japan"]);
    expect(options.statuses).toEqual(["Cancelled", "Shipped"]);
  });
});
