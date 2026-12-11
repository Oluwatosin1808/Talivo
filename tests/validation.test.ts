import { ConvexError } from "convex/values";
import { describe, expect, it } from "vitest";

import {
  boundedInt,
  cleanList,
  cleanText,
  cleanUrl,
  requiredText,
} from "../convex/lib/validation";

function messageOf(fn: () => unknown): string {
  try {
    fn();
  } catch (caught) {
    if (caught instanceof ConvexError) {
      const data = caught.data as { message?: unknown };
      return typeof data?.message === "string" ? data.message : "";
    }
    throw caught;
  }
  throw new Error("Expected the call to throw");
}

describe("cleanText", () => {
  it("trims and treats empty as undefined", () => {
    expect(cleanText("  hello  ", 50)).toBe("hello");
    expect(cleanText("   ", 50)).toBeUndefined();
    expect(cleanText(undefined, 50)).toBeUndefined();
  });

  it("rejects over-length text with a readable message", () => {
    expect(messageOf(() => cleanText("toolong", 3))).toContain("under 3");
  });
});

describe("requiredText", () => {
  it("enforces minimum and maximum lengths", () => {
    expect(requiredText("ab", 10, "a title", 2)).toBe("ab");
    expect(messageOf(() => requiredText("a", 10, "a title", 2))).toContain(
      "Enter a title",
    );
    expect(messageOf(() => requiredText("abcdef", 3, "a title"))).toContain(
      "under 3",
    );
  });
});

describe("cleanList", () => {
  it("trims, drops empties and de-duplicates case-insensitively", () => {
    expect(cleanList([" Photo ", "photo", "", "Video"], 10, 40)).toEqual([
      "Photo",
      "Video",
    ]);
  });

  it("caps the number of items", () => {
    expect(cleanList(["a", "b", "c"], 2, 40)).toEqual(["a", "b"]);
  });

  it("rejects over-length items", () => {
    expect(messageOf(() => cleanList(["x".repeat(50)], 10, 40))).toContain(
      "under 40",
    );
  });
});

describe("cleanUrl", () => {
  it("accepts http(s) URLs and normalises them", () => {
    expect(cleanUrl("https://example.com/a")).toBe("https://example.com/a");
  });

  it("rejects non-URLs and other protocols", () => {
    expect(messageOf(() => cleanUrl("not a url"))).toContain("full URL");
    expect(messageOf(() => cleanUrl("javascript:alert(1)"))).toContain("full URL");
  });
});

describe("boundedInt", () => {
  it("accepts integers inside the range", () => {
    expect(boundedInt(5, 1, 5, "out of range")).toBe(5);
  });

  it("rejects fractions and out-of-range values with the given message", () => {
    expect(messageOf(() => boundedInt(2.5, 1, 5, "whole stars only"))).toBe(
      "whole stars only",
    );
    expect(messageOf(() => boundedInt(6, 1, 5, "whole stars only"))).toBe(
      "whole stars only",
    );
  });
});
