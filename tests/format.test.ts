import { describe, expect, it } from "vitest";

import {
  dateInputToTimestamp,
  formatAverageRating,
  formatBudget,
  formatDate,
  formatDateInput,
  formatDuration,
  formatNaira,
  koboToNairaInput,
  parseNairaToKobo,
} from "../src/lib/format";

describe("formatNaira", () => {
  it("formats whole naira amounts with thousands separators", () => {
    expect(formatNaira(4_500_000)).toBe("₦45,000");
    expect(formatNaira(100_000)).toBe("₦1,000");
    expect(formatNaira(50_000)).toBe("₦500");
  });

  it("never shows kobo decimals for whole-naira amounts", () => {
    expect(formatNaira(0)).toBe("₦0");
  });
});

describe("formatBudget", () => {
  it("shows a range when max exceeds min", () => {
    expect(formatBudget(4_500_000, 6_000_000, "fixed")).toBe("₦45,000–₦60,000");
  });

  it("shows a single amount when there is no range", () => {
    expect(formatBudget(4_500_000, undefined, "fixed")).toBe("₦45,000");
    expect(formatBudget(4_500_000, 4_500_000, "daily")).toBe("₦45,000 / day");
  });
});

describe("parseNairaToKobo", () => {
  it("parses plain and comma-grouped input", () => {
    expect(parseNairaToKobo("45000")).toBe(4_500_000);
    expect(parseNairaToKobo("45,000")).toBe(4_500_000);
    expect(parseNairaToKobo("₦45,000")).toBe(4_500_000);
    expect(parseNairaToKobo(" 45000 ")).toBe(4_500_000);
  });

  it("rejects empty and non-numeric input", () => {
    expect(parseNairaToKobo("")).toBeNull();
    expect(parseNairaToKobo("abc")).toBeNull();
    expect(parseNairaToKobo("-100")).toBeNull();
    expect(parseNairaToKobo("0")).toBeNull();
  });
});

describe("koboToNairaInput round-trip", () => {
  it("round-trips through parseNairaToKobo", () => {
    for (const kobo of [100_000, 4_500_000, 12_345_600]) {
      expect(parseNairaToKobo(koboToNairaInput(kobo))).toBe(kobo);
    }
    expect(koboToNairaInput(undefined)).toBe("");
  });
});

describe("dates", () => {
  it("formats dates in UTC regardless of local timezone", () => {
    const ts = Date.UTC(2026, 11, 11);
    expect(formatDate(ts)).toBe("11 Dec 2026");
    expect(formatDateInput(ts)).toBe("2026-12-11");
  });

  it("stores a date input as end-of-day UTC", () => {
    const ts = dateInputToTimestamp("2026-12-25");
    expect(ts).toBe(Date.parse("2026-12-25T23:59:59.000Z"));
    expect(dateInputToTimestamp("")).toBeUndefined();
    expect(dateInputToTimestamp("not-a-date")).toBeUndefined();
  });
});

describe("formatDuration", () => {
  it("handles days, weeks and missing values", () => {
    expect(formatDuration(undefined)).toBeNull();
    expect(formatDuration(1)).toBe("1 day");
    expect(formatDuration(3)).toBe("3 days");
    expect(formatDuration(7)).toBe("1 week");
    expect(formatDuration(14)).toBe("2 weeks");
  });
});

describe("formatAverageRating", () => {
  it("shows one decimal place", () => {
    expect(formatAverageRating(4.666666)).toBe("4.7");
    expect(formatAverageRating(5)).toBe("5.0");
  });
});
