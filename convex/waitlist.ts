import { ConvexError, v } from "convex/values";
import { internal } from "./_generated/api";
import { mutation } from "./_generated/server";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/* Adds someone to the early-access list. Submitting the same address twice is
   treated as success and updates their intent instead of creating a duplicate
   row. The client validates too, but never trust the client. */
export const join = mutation({
  args: {
    email: v.string(),
    intent: v.union(v.literal("work"), v.literal("hire")),
  },
  handler: async (ctx, { email, intent }) => {
    const normalized = email.trim().toLowerCase();

    if (normalized.length > 254 || !emailPattern.test(normalized)) {
      throw new ConvexError("That email address doesn’t look right.");
    }

    const existing = await ctx.db
      .query("waitlist")
      .withIndex("by_email", (q) => q.eq("email", normalized))
      .unique();

    if (existing) {
      if (existing.intent !== intent) {
        await ctx.db.patch(existing._id, { intent });
      }
      return { status: "already_joined" as const };
    }

    await ctx.db.insert("waitlist", {
      email: normalized,
      intent,
      createdAt: Date.now(),
    });

    await ctx.scheduler.runAfter(0, internal.notify.newSignup, {
      email: normalized,
      intent,
    });

    return { status: "joined" as const };
  },
});
