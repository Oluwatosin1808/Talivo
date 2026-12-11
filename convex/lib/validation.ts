import { ConvexError } from "convex/values";

/* Shared input cleaning for app mutations. Keeping the rules in one place
   means a gig and an onboarding profile reject the same junk the same way. */

export function cleanText(
  value: string | undefined,
  maxLength: number,
): string | undefined {
  if (value === undefined) return undefined;
  const trimmed = value.trim();
  if (trimmed === "") return undefined;
  if (trimmed.length > maxLength) {
    throw new ConvexError({
      code: "INVALID_INPUT",
      message: `Keep this under ${maxLength} characters.`,
    });
  }
  return trimmed;
}

export function requiredText(
  value: string,
  maxLength: number,
  field: string,
  minimum = 1,
): string {
  const trimmed = value.trim();
  if (trimmed.length < minimum) {
    throw new ConvexError({
      code: "INVALID_INPUT",
      message: `Enter ${field}.`,
    });
  }
  if (trimmed.length > maxLength) {
    throw new ConvexError({
      code: "INVALID_INPUT",
      message: `Keep ${field} under ${maxLength} characters.`,
    });
  }
  return trimmed;
}

export function cleanList(
  values: string[] | undefined,
  maxItems: number,
  maxItemLength: number,
): string[] {
  if (values === undefined) return [];
  const seen = new Set<string>();
  const cleaned: string[] = [];
  for (const value of values) {
    const trimmed = value.trim();
    if (trimmed === "") continue;
    if (trimmed.length > maxItemLength) {
      throw new ConvexError({
        code: "INVALID_INPUT",
        message: `Each item must be under ${maxItemLength} characters.`,
      });
    }
    const key = trimmed.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    cleaned.push(trimmed);
    if (cleaned.length >= maxItems) break;
  }
  return cleaned;
}

export function cleanUrl(value: string | undefined): string | undefined {
  const trimmed = cleanText(value, 300);
  if (trimmed === undefined) return undefined;
  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    throw new ConvexError({
      code: "INVALID_INPUT",
      message: "Enter a full URL starting with http:// or https://.",
    });
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new ConvexError({
      code: "INVALID_INPUT",
      message: "Enter a full URL starting with http:// or https://.",
    });
  }
  return url.toString();
}

/** Whole number inside an inclusive range, with a readable error. */
export function boundedInt(
  value: number,
  minimum: number,
  maximum: number,
  message: string,
): number {
  if (!Number.isInteger(value) || value < minimum || value > maximum) {
    throw new ConvexError({ code: "INVALID_INPUT", message });
  }
  return value;
}
