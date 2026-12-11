import { ConvexError } from "convex/values";

/** A readable message from a Convex mutation failure, or a safe fallback. */
export function errorMessage(cause: unknown, fallback: string): string {
  if (cause instanceof ConvexError) {
    const data = cause.data as { message?: unknown } | string | undefined;
    if (typeof data === "string") return data;
    if (data && typeof data.message === "string") return data.message;
  }
  if (cause instanceof Error && cause.message) return cause.message;
  return fallback;
}
