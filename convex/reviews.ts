import { ConvexError, v } from "convex/values";

import type { Doc, Id } from "./_generated/dataModel";
import type { QueryCtx } from "./_generated/server";
import { mutation, query } from "./_generated/server";
import { requireUser } from "./lib/auth";
import { notifyUser } from "./lib/notifications";
import { boundedInt, cleanText } from "./lib/validation";

/**
 * Reviews exchanged after a job completes. One review per party per job,
 * ratings are whole stars 1–5, and every aggregate is computed from these
 * rows at read time — nothing is seeded or invented.
 */

async function reviewerName(ctx: QueryCtx, userId: Id<"users">) {
  const user = await ctx.db.get(userId);
  return user?.name.trim() || "Talivo member";
}

/** Average rating and count for a user, derived purely from review rows. */
export async function ratingSummary(
  ctx: QueryCtx,
  userId: Id<"users">,
): Promise<{ average: number | null; count: number }> {
  const rows = await ctx.db
    .query("reviews")
    .withIndex("by_reviewee_created", (q) => q.eq("revieweeId", userId))
    .take(500);
  if (rows.length === 0) return { average: null, count: 0 };
  const total = rows.reduce((sum, row) => sum + row.rating, 0);
  return {
    average: Math.round((total / rows.length) * 10) / 10,
    count: rows.length,
  };
}

/** Completed-job count for a worker, counted from job rows (the source). */
export async function completedJobCount(
  ctx: QueryCtx,
  workerId: Id<"users">,
): Promise<number> {
  const rows = await ctx.db
    .query("jobs")
    .withIndex("by_worker_created", (q) => q.eq("workerId", workerId))
    .take(500);
  return rows.filter((row) => row.status === "completed").length;
}

/** Leave a review for the other party of a completed job. */
export const createReview = mutation({
  args: {
    jobId: v.id("jobs"),
    rating: v.number(),
    comment: v.optional(v.string()),
  },
  returns: v.id("reviews"),
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const job = await ctx.db.get(args.jobId);
    if (job === null) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "That job does not exist.",
      });
    }
    if (job.clientId !== user._id && job.workerId !== user._id) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "That job does not exist.",
      });
    }
    if (job.status !== "completed") {
      throw new ConvexError({
        code: "INVALID_STATE",
        message: "You can only review a job once the work is complete.",
      });
    }

    const rating = boundedInt(args.rating, 1, 5, "Choose a rating from 1 to 5 stars.");

    const existing = await ctx.db
      .query("reviews")
      .withIndex("by_job_reviewer", (q) =>
        q.eq("jobId", job._id).eq("reviewerId", user._id),
      )
      .unique();
    if (existing !== null) {
      throw new ConvexError({
        code: "ALREADY_REVIEWED",
        message: "You have already reviewed this job.",
      });
    }

    const revieweeId = job.clientId === user._id ? job.workerId : job.clientId;
    const reviewId = await ctx.db.insert("reviews", {
      jobId: job._id,
      reviewerId: user._id,
      revieweeId,
      rating,
      comment: cleanText(args.comment, 600),
      createdAt: Date.now(),
    });

    await ctx.db.insert("auditLogs", {
      actorId: user._id,
      action: "review.created",
      entityType: "reviews",
      entityId: reviewId,
      metadata: { jobId: job._id, rating },
      createdAt: Date.now(),
    });

    const gig = await ctx.db.get(job.gigId);
    await notifyUser(ctx, {
      userId: revieweeId,
      type: "review.received",
      title: `${rating}★ review received`,
      body: `${user.name.trim() || "The other party"} reviewed your work on “${gig?.title ?? "a gig"}”.`,
      link: `/app/workers/${revieweeId}`,
    });

    return reviewId;
  },
});

/** The signed-in user's own review of a job, if they have left one. */
export const myReviewForJob = query({
  args: { jobId: v.id("jobs") },
  returns: v.union(v.null(), v.object({
    _id: v.id("reviews"),
    rating: v.number(),
    comment: v.optional(v.string()),
    createdAt: v.number(),
  })),
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const review = await ctx.db
      .query("reviews")
      .withIndex("by_job_reviewer", (q) =>
        q.eq("jobId", args.jobId).eq("reviewerId", user._id),
      )
      .unique();
    if (review === null) return null;
    return {
      _id: review._id,
      rating: review.rating,
      comment: review.comment,
      createdAt: review.createdAt,
    };
  },
});

/** Reviews received by a user, with reviewer names and gig titles. */
export const listForUser = query({
  args: {
    userId: v.id("users"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    await requireUser(ctx);
    const limit = Math.min(Math.max(args.limit ?? 20, 1), 100);

    const rows = await ctx.db
      .query("reviews")
      .withIndex("by_reviewee_created", (q) => q.eq("revieweeId", args.userId))
      .order("desc")
      .take(limit);

    return await Promise.all(
      rows.map(async (review: Doc<"reviews">) => {
        const job = await ctx.db.get(review.jobId);
        const gig = job ? await ctx.db.get(job.gigId) : null;
        return {
          review,
          reviewerName: await reviewerName(ctx, review.reviewerId),
          gigTitle: gig?.title ?? "A gig",
        };
      }),
    );
  },
});
