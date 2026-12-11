import { ConvexError, v } from "convex/values";

import type { Id } from "./_generated/dataModel";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import { mutation, query } from "./_generated/server";
import { requireAdmin } from "./lib/auth";

/**
 * Administrative reads and actions. Every function here is gated by
 * `requireAdmin`, and every write lands in the audit log. Suspension hides
 * an account from the worker directory and blocks posting/applying; it
 * never deletes history.
 */

async function adminAudit(
  ctx: MutationCtx,
  actorId: Id<"users">,
  action: string,
  entityType: string,
  entityId: string,
  metadata?: Record<string, unknown>,
) {
  await ctx.db.insert("auditLogs", {
    actorId,
    action,
    entityType,
    entityId,
    metadata,
    createdAt: Date.now(),
  });
}

async function personLabel(ctx: QueryCtx, userId: Id<"users">) {
  const user = await ctx.db.get(userId);
  if (user === null) return { name: "Unknown user", email: "" };
  return {
    name: user.name.trim() || "Unnamed user",
    email: user.email,
  };
}

/** Platform counts for the admin overview. Counts are capped takes — this
    marketplace is small and the numbers are operational, not analytics. */
export const stats = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    const [users, gigs, jobs, payments, waitlist, reviews, recentAudit] =
      await Promise.all([
        ctx.db.query("users").take(5000),
        ctx.db.query("gigs").take(5000),
        ctx.db.query("jobs").take(5000),
        ctx.db.query("payments").take(5000),
        ctx.db.query("waitlist").take(5000),
        ctx.db.query("reviews").take(5000),
        ctx.db
          .query("auditLogs")
          .withIndex("by_created")
          .order("desc")
          .take(15),
      ]);

    const countBy = (rows: Array<{ status: string }>, status: string) =>
      rows.filter((row) => row.status === status).length;

    return {
      users: users.length,
      admins: users.filter((u) => u.isAdmin).length,
      suspended: users.filter((u) => u.suspendedAt !== undefined).length,
      gigsOpen: countBy(gigs, "open"),
      gigsFilled: countBy(gigs, "filled"),
      gigsTotal: gigs.length,
      jobsActive: jobs.filter(
        (j) => j.status === "agreed" || j.status === "in_progress",
      ).length,
      jobsSubmitted: countBy(jobs, "submitted"),
      jobsCompleted: countBy(jobs, "completed"),
      jobsTotal: jobs.length,
      paymentsPending: countBy(payments, "pending"),
      paymentsPaid: countBy(payments, "paid"),
      paymentsConfirmed: countBy(payments, "confirmed"),
      waitlist: waitlist.length,
      reviews: reviews.length,
      recentAudit,
    };
  },
});

/** All users, newest first, optionally filtered by name/email. */
export const listUsers = query({
  args: { search: v.optional(v.string()) },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const search = (args.search ?? "").trim().toLowerCase();
    const rows = await ctx.db.query("users").order("desc").take(300);
    return rows
      .filter(
        (user) =>
          search === "" ||
          user.name.toLowerCase().includes(search) ||
          user.email.toLowerCase().includes(search),
      )
      .map((user) => ({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isAdmin: user.isAdmin,
        onboardingComplete: user.onboardingComplete,
        suspendedAt: user.suspendedAt,
        createdAt: user.createdAt,
      }));
  },
});

/** Grant or revoke administrator access. You cannot demote yourself. */
export const setUserAdmin = mutation({
  args: { userId: v.id("users"), isAdmin: v.boolean() },
  returns: v.null(),
  handler: async (ctx, args) => {
    const admin = await requireAdmin(ctx);
    const target = await ctx.db.get(args.userId);
    if (target === null) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "That user does not exist.",
      });
    }
    if (target._id === admin._id && !args.isAdmin) {
      throw new ConvexError({
        code: "INVALID_STATE",
        message: "You can't remove your own admin access.",
      });
    }
    await ctx.db.patch(target._id, {
      isAdmin: args.isAdmin,
      updatedAt: Date.now(),
    });
    await adminAudit(ctx, admin._id, "admin.user_admin_changed", "users", target._id, {
      isAdmin: args.isAdmin,
      email: target.email,
    });
    return null;
  },
});

/** Suspend or reinstate an account. You cannot suspend yourself. */
export const setSuspended = mutation({
  args: { userId: v.id("users"), suspended: v.boolean() },
  returns: v.null(),
  handler: async (ctx, args) => {
    const admin = await requireAdmin(ctx);
    const target = await ctx.db.get(args.userId);
    if (target === null) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "That user does not exist.",
      });
    }
    if (target._id === admin._id) {
      throw new ConvexError({
        code: "INVALID_STATE",
        message: "You can't suspend your own account.",
      });
    }
    await ctx.db.patch(target._id, {
      suspendedAt: args.suspended ? Date.now() : undefined,
      updatedAt: Date.now(),
    });
    await adminAudit(
      ctx,
      admin._id,
      args.suspended ? "admin.user_suspended" : "admin.user_reinstated",
      "users",
      target._id,
      { email: target.email },
    );
    return null;
  },
});

/** Every gig across all statuses, with the client's label. */
export const listGigs = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const gigs = await ctx.db.query("gigs").order("desc").take(300);
    return await Promise.all(
      gigs.map(async (gig) => ({
        gig,
        client: await personLabel(ctx, gig.clientId),
      })),
    );
  },
});

/** Close any gig that is not already filled (moderation). */
export const closeGig = mutation({
  args: { gigId: v.id("gigs") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const admin = await requireAdmin(ctx);
    const gig = await ctx.db.get(args.gigId);
    if (gig === null) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "That gig does not exist.",
      });
    }
    if (gig.status === "filled") {
      throw new ConvexError({
        code: "INVALID_STATE",
        message: "This gig is already filled.",
      });
    }
    const now = Date.now();
    await ctx.db.patch(gig._id, {
      status: "closed",
      closedAt: now,
      updatedAt: now,
    });
    await adminAudit(ctx, admin._id, "admin.gig_closed", "gigs", gig._id, {
      title: gig.title,
    });
    return null;
  },
});

/** Every job with gig title and both party labels (read-only oversight). */
export const listJobs = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const jobs = await ctx.db.query("jobs").order("desc").take(300);
    return await Promise.all(
      jobs.map(async (job) => {
        const [gig, client, worker] = await Promise.all([
          ctx.db.get(job.gigId),
          personLabel(ctx, job.clientId),
          personLabel(ctx, job.workerId),
        ]);
        return { job, gigTitle: gig?.title ?? "Unknown gig", client, worker };
      }),
    );
  },
});

/** Every payment record, newest first. */
export const listPayments = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const payments = await ctx.db.query("payments").order("desc").take(300);
    return await Promise.all(
      payments.map(async (payment) => {
        const job = await ctx.db.get(payment.jobId);
        const gig = job ? await ctx.db.get(job.gigId) : null;
        return {
          payment,
          gigTitle: gig?.title ?? "Unknown gig",
          client: await personLabel(ctx, payment.clientId),
          worker: await personLabel(ctx, payment.workerId),
        };
      }),
    );
  },
});

/** The waitlist, newest first. */
export const listWaitlist = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return await ctx.db.query("waitlist").order("desc").take(500);
  },
});

/** Remove a waitlist entry by email (privacy request or cleanup). */
export const removeWaitlistByEmail = mutation({
  args: { email: v.string() },
  returns: v.boolean(),
  handler: async (ctx, args) => {
    const admin = await requireAdmin(ctx);
    const normalized = args.email.trim().toLowerCase();
    const existing = await ctx.db
      .query("waitlist")
      .withIndex("by_email", (q) => q.eq("email", normalized))
      .unique();
    if (existing === null) return false;
    await ctx.db.delete(existing._id);
    await adminAudit(ctx, admin._id, "admin.waitlist_removed", "waitlist", existing._id, {
      email: normalized,
    });
    return true;
  },
});

/** Remove a review that breaks the rules (moderation). */
export const deleteReview = mutation({
  args: { reviewId: v.id("reviews") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const admin = await requireAdmin(ctx);
    const review = await ctx.db.get(args.reviewId);
    if (review === null) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "That review does not exist.",
      });
    }
    await ctx.db.delete(review._id);
    await adminAudit(ctx, admin._id, "admin.review_deleted", "reviews", review._id, {
      rating: review.rating,
    });
    return null;
  },
});

/** All reviews, newest first, for moderation. */
export const listReviews = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const rows = await ctx.db.query("reviews").order("desc").take(300);
    return await Promise.all(
      rows.map(async (review) => ({
        review,
        reviewer: await personLabel(ctx, review.reviewerId),
        reviewee: await personLabel(ctx, review.revieweeId),
      })),
    );
  },
});
