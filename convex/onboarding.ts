import { ConvexError, v } from "convex/values";

import { mutation } from "./_generated/server";
import { requireUser } from "./lib/auth";

const role = v.union(
  v.literal("worker"),
  v.literal("client"),
  v.literal("both"),
);

const MAX_SHORT_TEXT = 120;
const MAX_LONG_TEXT = 600;

function cleanText(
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

function cleanList(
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

function cleanUrl(value: string | undefined): string | undefined {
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

/**
 * Finish account setup. One form covers both sides of the marketplace: people
 * who only want work, people who only want to hire, and people who do both.
 */
export const completeOnboarding = mutation({
  args: {
    name: v.string(),
    role,
    location: v.optional(v.string()),
    phone: v.optional(v.string()),
    headline: v.optional(v.string()),
    bio: v.optional(v.string()),
    skills: v.optional(v.array(v.string())),
    categories: v.optional(v.array(v.string())),
    availability: v.optional(v.string()),
    portfolioUrl: v.optional(v.string()),
    yearsExperience: v.optional(v.number()),
    companyName: v.optional(v.string()),
    companyType: v.optional(v.string()),
    website: v.optional(v.string()),
    hireCategories: v.optional(v.array(v.string())),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);

    const name = cleanText(args.name, 80);
    if (name === undefined || name.length < 2) {
      throw new ConvexError({
        code: "INVALID_INPUT",
        message: "Enter your name so people know who they are working with.",
      });
    }

    const isWorker = args.role === "worker" || args.role === "both";
    const isClient = args.role === "client" || args.role === "both";
    const now = Date.now();

    const skills = isWorker
      ? cleanList(args.skills, 12, 40)
      : [];
    const categories = isWorker
      ? cleanList(args.categories, 8, 60)
      : [];
    const hireCategories = isClient
      ? cleanList(args.hireCategories, 8, 60)
      : [];

    if (isWorker && skills.length === 0) {
      throw new ConvexError({
        code: "INVALID_INPUT",
        message: "Add at least one skill so clients can find you.",
      });
    }

    if (isClient && hireCategories.length === 0) {
      throw new ConvexError({
        code: "INVALID_INPUT",
        message: "Choose at least one category you might hire for.",
      });
    }

    const yearsExperience =
      isWorker && args.yearsExperience !== undefined
        ? Math.max(0, Math.min(60, Math.round(args.yearsExperience)))
        : undefined;

    await ctx.db.patch(user._id, {
      name,
      role: args.role,
      location: cleanText(args.location, 80),
      phone: cleanText(args.phone, 32),
      headline: cleanText(args.headline, MAX_SHORT_TEXT),
      bio: cleanText(args.bio, MAX_LONG_TEXT),
      onboardingComplete: true,
      updatedAt: now,
    });

    if (isWorker) {
      const existing = await ctx.db
        .query("workerProfiles")
        .withIndex("by_user", (q) => q.eq("userId", user._id))
        .unique();
      const workerFields = {
        skills,
        categories,
        availability: cleanText(args.availability, MAX_SHORT_TEXT),
        portfolioUrl: cleanUrl(args.portfolioUrl),
        yearsExperience,
        updatedAt: now,
      };
      if (existing === null) {
        await ctx.db.insert("workerProfiles", {
          userId: user._id,
          completedJobs: 0,
          createdAt: now,
          ...workerFields,
        });
      } else {
        await ctx.db.patch(existing._id, workerFields);
      }
    }

    if (isClient) {
      const existing = await ctx.db
        .query("clientProfiles")
        .withIndex("by_user", (q) => q.eq("userId", user._id))
        .unique();
      const clientFields = {
        companyName: cleanText(args.companyName, 80),
        companyType: cleanText(args.companyType, 60),
        website: cleanUrl(args.website),
        hireCategories,
        updatedAt: now,
      };
      if (existing === null) {
        await ctx.db.insert("clientProfiles", {
          userId: user._id,
          createdAt: now,
          ...clientFields,
        });
      } else {
        await ctx.db.patch(existing._id, clientFields);
      }
    }

    await ctx.db.insert("auditLogs", {
      actorId: user._id,
      action: "onboarding.completed",
      entityType: "users",
      entityId: user._id,
      metadata: { role: args.role },
      createdAt: now,
    });

    return null;
  },
});
