import { ConvexError, v } from "convex/values";
import { internal } from "./_generated/api";
import { internalMutation, mutation } from "./_generated/server";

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

/* Operations only (`npx convex run waitlist:removeByEmail`): honour a request
   to be removed from the list, or clear a test row. Internal, so the public
   form can never call it. */
export const removeByEmail = internalMutation({
  args: { email: v.string() },
  returns: v.boolean(),
  handler: async (ctx, { email }) => {
    const normalized = email.trim().toLowerCase();
    const existing = await ctx.db
      .query("waitlist")
      .withIndex("by_email", (q) => q.eq("email", normalized))
      .unique();
    if (!existing) return false;
    await ctx.db.delete(existing._id);
    return true;
  },
});
