import { v } from "convex/values";

import type { Id } from "./_generated/dataModel";
import { query } from "./_generated/server";
import { requireUser } from "./lib/auth";
import { completedJobCount, ratingSummary } from "./reviews";

/**
 * Public profile reads for the marketplace. These expose only fields users
 * already share when they apply or post (name, headline, bio, skills,
 * company) — never email or phone. Suspended accounts are hidden from the
 * directory.
 */

export const getPublicProfile = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    await requireUser(ctx);
    const user = await ctx.db.get(args.userId);
    if (user === null || user.suspendedAt !== undefined) return null;

    const [workerProfile, clientProfile, rating, completedJobs] =
      await Promise.all([
        ctx.db
          .query("workerProfiles")
          .withIndex("by_user", (q) => q.eq("userId", args.userId))
          .unique(),
        ctx.db
          .query("clientProfiles")
          .withIndex("by_user", (q) => q.eq("userId", args.userId))
          .unique(),
        ratingSummary(ctx, args.userId),
        completedJobCount(ctx, args.userId),
      ]);

    return {
      user: {
        _id: user._id,
        name: user.name.trim() || "Talivo member",
        role: user.role,
        headline: user.headline ?? null,
        bio: user.bio ?? null,
        location: user.location ?? null,
        createdAt: user.createdAt,
      },
      workerProfile,
      clientProfile,
      rating,
      completedJobs,
    };
  },
});

/** Worker directory: everyone with a worker profile, best first. */
export const listWorkers = query({
  args: { search: v.optional(v.string()) },
  handler: async (ctx, args) => {
    await requireUser(ctx);
    const search = (args.search ?? "").trim().toLowerCase();

    const profiles = await ctx.db.query("workerProfiles").take(200);

    const workers = await Promise.all(
      profiles.map(async (profile) => {
        const user = await ctx.db.get(profile.userId);
        if (user === null || user.suspendedAt !== undefined) return null;
        const [rating, completedJobs] = await Promise.all([
          ratingSummary(ctx, profile.userId),
          completedJobCount(ctx, profile.userId),
        ]);
        return {
          userId: profile.userId as Id<"users">,
          name: user.name.trim() || "Talivo member",
          headline: user.headline ?? null,
          location: user.location ?? null,
          skills: profile.skills,
          categories: profile.categories,
          availability: profile.availability ?? null,
          yearsExperience: profile.yearsExperience ?? null,
          rating,
          completedJobs,
        };
      }),
    );

    const visible = workers.filter(
      (worker): worker is NonNullable<typeof worker> => worker !== null,
    );

    const filtered =
      search === ""
        ? visible
        : visible.filter((worker) => {
            const haystack = [
              worker.name,
              worker.headline ?? "",
              worker.location ?? "",
              ...worker.skills,
              ...worker.categories,
            ]
              .join(" ")
              .toLowerCase();
            return haystack.includes(search);
          });

    return filtered
      .sort((a, b) => b.completedJobs - a.completedJobs)
      .slice(0, 60);
  },
});
