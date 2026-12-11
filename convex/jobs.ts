import { ConvexError, v } from "convex/values";

import type { Doc, Id } from "./_generated/dataModel";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import { mutation, query } from "./_generated/server";
import { requireUser } from "./lib/auth";
import { notifyUser } from "./lib/notifications";
import { cleanText, requiredText } from "./lib/validation";

/**
 * Jobs and their off-platform payment records.
 *
 * A job is created the moment a client accepts an application. The worker
 * starts and submits the work, the client confirms completion, and payment
 * is recorded here as an off-platform settlement trail: the client marks it
 * paid, the worker confirms receipt. Talivo never holds the money.
 */

function notFound() {
  return new ConvexError({
    code: "NOT_FOUND",
    message: "That job does not exist.",
  });
}

function invalidState(message: string) {
  return new ConvexError({ code: "INVALID_STATE", message });
}

/** The signed-in user must be the job's client or worker. */
function assertParty(
  job: Doc<"jobs">,
  userId: Id<"users">,
): { viewerIsClient: boolean } {
  if (job.clientId === userId) return { viewerIsClient: true };
  if (job.workerId === userId) return { viewerIsClient: false };
  throw notFound();
}

async function loadJob(ctx: QueryCtx | MutationCtx, jobId: Id<"jobs">) {
  const job = await ctx.db.get(jobId);
  if (job === null) throw notFound();
  return job;
}

async function paymentForJob(ctx: QueryCtx | MutationCtx, jobId: Id<"jobs">) {
  return await ctx.db
    .query("payments")
    .withIndex("by_job", (q) => q.eq("jobId", jobId))
    .unique();
}

async function personName(ctx: QueryCtx | MutationCtx, userId: Id<"users">) {
  const user = await ctx.db.get(userId);
  if (user === null) return { name: "Talivo member", headline: null as string | null };
  return {
    name: user.name.trim() || "Talivo member",
    headline: user.headline ?? null,
  };
}

async function gigTitle(ctx: QueryCtx | MutationCtx, job: Doc<"jobs">) {
  const gig = await ctx.db.get(job.gigId);
  return gig?.title ?? "your gig";
}

async function audit(
  ctx: MutationCtx,
  actorId: Id<"users">,
  action: string,
  jobId: Id<"jobs">,
  now: number,
) {
  await ctx.db.insert("auditLogs", {
    actorId,
    action,
    entityType: "jobs",
    entityId: jobId,
    metadata: { jobId },
    createdAt: now,
  });
}

/* ------------------------------------------------------------------ queries */

/** Jobs the signed-in worker is doing, newest first. */
export const myJobs = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    if (user.role !== "worker" && user.role !== "both") return [];

    const jobs = await ctx.db
      .query("jobs")
      .withIndex("by_worker_created", (q) => q.eq("workerId", user._id))
      .order("desc")
      .take(100);

    return await Promise.all(
      jobs.map(async (job) => {
        const [gig, client, payment] = await Promise.all([
          ctx.db.get(job.gigId),
          personName(ctx, job.clientId),
          paymentForJob(ctx, job._id),
        ]);
        return { job, gig, client, payment };
      }),
    );
  },
});

/** Jobs on gigs the signed-in client has filled, newest first. */
export const clientJobs = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    if (user.role !== "client" && user.role !== "both") return [];

    const jobs = await ctx.db
      .query("jobs")
      .withIndex("by_client_created", (q) => q.eq("clientId", user._id))
      .order("desc")
      .take(100);

    return await Promise.all(
      jobs.map(async (job) => {
        const [gig, worker, payment] = await Promise.all([
          ctx.db.get(job.gigId),
          personName(ctx, job.workerId),
          paymentForJob(ctx, job._id),
        ]);
        return { job, gig, worker, payment };
      }),
    );
  },
});

/** One job with its gig, the other party and its payment record. */
export const getJob = query({
  args: { jobId: v.id("jobs") },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const job = await ctx.db.get(args.jobId);
    if (job === null) return null;
    if (job.clientId !== user._id && job.workerId !== user._id) return null;

    const viewerIsClient = job.clientId === user._id;
    const [gig, otherParty, payment] = await Promise.all([
      ctx.db.get(job.gigId),
      personName(ctx, viewerIsClient ? job.workerId : job.clientId),
      paymentForJob(ctx, job._id),
    ]);

    return { job, gig, otherParty, payment, viewerIsClient };
  },
});

/* ---------------------------------------------------------------- mutations */

/** Worker: mark agreed work as in progress. */
export const startJob = mutation({
  args: { jobId: v.id("jobs") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const job = await loadJob(ctx, args.jobId);
    const { viewerIsClient } = assertParty(job, user._id);
    if (viewerIsClient) {
      throw new ConvexError({
        code: "FORBIDDEN",
        message: "Only the worker can start this job.",
      });
    }
    if (job.status !== "agreed") {
      throw invalidState("This job has already started or finished.");
    }

    const now = Date.now();
    await ctx.db.patch(job._id, {
      status: "in_progress",
      startedAt: now,
      updatedAt: now,
    });
    await audit(ctx, user._id, "job.started", job._id, now);
    await notifyUser(ctx, {
      userId: job.clientId,
      type: "job.started",
      title: "Work started",
      body: `${user.name.trim() || "The worker"} started “${await gigTitle(ctx, job)}”.`,
      link: "/app/client/jobs",
    });
    return null;
  },
});

/** Worker: submit the finished work for the client to confirm. */
export const submitJob = mutation({
  args: {
    jobId: v.id("jobs"),
    deliveryNote: v.optional(v.string()),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const job = await loadJob(ctx, args.jobId);
    const { viewerIsClient } = assertParty(job, user._id);
    if (viewerIsClient) {
      throw new ConvexError({
        code: "FORBIDDEN",
        message: "Only the worker can submit this job.",
      });
    }
    if (job.status !== "agreed" && job.status !== "in_progress") {
      throw invalidState("This job can no longer be submitted.");
    }

    const now = Date.now();
    await ctx.db.patch(job._id, {
      status: "submitted",
      deliveryNote: cleanText(args.deliveryNote, 1000),
      submittedAt: now,
      updatedAt: now,
    });
    await audit(ctx, user._id, "job.submitted", job._id, now);
    await notifyUser(ctx, {
      userId: job.clientId,
      type: "job.submitted",
      title: "Work submitted",
      body: `${user.name.trim() || "The worker"} submitted “${await gigTitle(ctx, job)}” for your review.`,
      link: "/app/client/jobs",
    });
    return null;
  },
});

/** Client: confirm the submitted work is complete. */
export const completeJob = mutation({
  args: { jobId: v.id("jobs") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const job = await loadJob(ctx, args.jobId);
    const { viewerIsClient } = assertParty(job, user._id);
    if (!viewerIsClient) {
      throw new ConvexError({
        code: "FORBIDDEN",
        message: "Only the client can confirm completion.",
      });
    }
    if (job.status !== "submitted") {
      throw invalidState("Only submitted work can be confirmed complete.");
    }

    const now = Date.now();
    await ctx.db.patch(job._id, {
      status: "completed",
      completedAt: now,
      updatedAt: now,
    });
    await audit(ctx, user._id, "job.completed", job._id, now);

    // The worker profile's completed count is derived from jobs the client
    // actually confirmed — incremented here, inside the same mutation.
    const workerProfile = await ctx.db
      .query("workerProfiles")
      .withIndex("by_user", (q) => q.eq("userId", job.workerId))
      .unique();
    if (workerProfile !== null) {
      await ctx.db.patch(workerProfile._id, {
        completedJobs: workerProfile.completedJobs + 1,
        updatedAt: now,
      });
    }

    await notifyUser(ctx, {
      userId: job.workerId,
      type: "job.completed",
      title: "Work confirmed complete",
      body: `Your work on “${await gigTitle(ctx, job)}” was confirmed complete. You can now leave a review.`,
      link: "/app/worker/jobs",
    });
    return null;
  },
});

/** Client: send submitted work back for changes, with a note for the worker. */
export const requestChanges = mutation({
  args: {
    jobId: v.id("jobs"),
    note: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const job = await loadJob(ctx, args.jobId);
    const { viewerIsClient } = assertParty(job, user._id);
    if (!viewerIsClient) {
      throw new ConvexError({
        code: "FORBIDDEN",
        message: "Only the client can send work back for changes.",
      });
    }
    if (job.status !== "submitted") {
      throw invalidState("Only submitted work can be sent back for changes.");
    }

    const note = requiredText(args.note, 1000, "a note about what to change", 10);
    const now = Date.now();
    await ctx.db.patch(job._id, {
      status: "in_progress",
      changeRequestNote: note,
      updatedAt: now,
    });
    await audit(ctx, user._id, "job.changes_requested", job._id, now);
    await notifyUser(ctx, {
      userId: job.workerId,
      type: "job.changes_requested",
      title: "Changes requested",
      body: `The client asked for changes on “${await gigTitle(ctx, job)}”: ${note}`,
      link: "/app/worker/jobs",
    });
    return null;
  },
});

/** Either party: cancel a job that has not been completed or paid-confirmed. */
export const cancelJob = mutation({
  args: {
    jobId: v.id("jobs"),
    reason: v.optional(v.string()),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const job = await loadJob(ctx, args.jobId);
    const { viewerIsClient } = assertParty(job, user._id);

    if (job.status === "completed" || job.status === "cancelled") {
      throw invalidState("This job is already finished.");
    }
    const payment = await paymentForJob(ctx, job._id);
    if (payment?.status === "confirmed") {
      throw invalidState(
        "Payment has already been confirmed for this job, so it cannot be cancelled here.",
      );
    }

    const now = Date.now();
    await ctx.db.patch(job._id, {
      status: "cancelled",
      cancelReason: cleanText(args.reason, 500),
      cancelledAt: now,
      updatedAt: now,
    });
    await audit(ctx, user._id, "job.cancelled", job._id, now);
    await notifyUser(ctx, {
      userId: viewerIsClient ? job.workerId : job.clientId,
      type: "job.cancelled",
      title: "Job cancelled",
      body: `“${await gigTitle(ctx, job)}” was cancelled by ${viewerIsClient ? "the client" : "the worker"}.`,
      link: viewerIsClient ? "/app/worker/jobs" : "/app/client/jobs",
    });
    return null;
  },
});

/**
 * Client: record that the agreed amount has been paid outside Talivo
 * (for example by bank transfer). This only records the fact; no money
 * moves through the platform.
 */
export const markPaymentPaid = mutation({
  args: {
    jobId: v.id("jobs"),
    paymentNote: v.optional(v.string()),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const job = await loadJob(ctx, args.jobId);
    const { viewerIsClient } = assertParty(job, user._id);
    if (!viewerIsClient) {
      throw new ConvexError({
        code: "FORBIDDEN",
        message: "Only the client can mark this payment as paid.",
      });
    }
    if (job.status === "cancelled") {
      throw invalidState("This job was cancelled, so there is nothing to pay.");
    }

    const payment = await paymentForJob(ctx, job._id);
    if (payment === null) {
      throw invalidState("This job has no payment record yet.");
    }
    if (payment.status !== "pending") {
      throw invalidState("This payment has already been recorded.");
    }

    const now = Date.now();
    await ctx.db.patch(payment._id, {
      status: "paid",
      provider: payment.provider ?? "off_platform",
      paymentNote: cleanText(args.paymentNote, 200),
      paidAt: now,
      updatedAt: now,
    });
    await audit(ctx, user._id, "payment.marked_paid", job._id, now);
    await notifyUser(ctx, {
      userId: job.workerId,
      type: "payment.paid",
      title: "Payment marked paid",
      body: `The client marked payment for “${await gigTitle(ctx, job)}” as paid. Please confirm when it arrives.`,
      link: "/app/worker/jobs",
    });
    return null;
  },
});

/** Worker: confirm the off-platform payment arrived. */
export const confirmPaymentReceived = mutation({
  args: { jobId: v.id("jobs") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const job = await loadJob(ctx, args.jobId);
    const { viewerIsClient } = assertParty(job, user._id);
    if (viewerIsClient) {
      throw new ConvexError({
        code: "FORBIDDEN",
        message: "Only the worker can confirm receipt of payment.",
      });
    }

    const payment = await paymentForJob(ctx, job._id);
    if (payment === null) {
      throw invalidState("This job has no payment record yet.");
    }
    if (payment.status !== "paid") {
      throw invalidState(
        "The client has not marked this payment as paid yet.",
      );
    }

    const now = Date.now();
    await ctx.db.patch(payment._id, {
      status: "confirmed",
      confirmedAt: now,
      updatedAt: now,
    });
    await audit(ctx, user._id, "payment.confirmed", job._id, now);
    await notifyUser(ctx, {
      userId: job.clientId,
      type: "payment.confirmed",
      title: "Payment confirmed",
      body: `The worker confirmed receipt of payment for “${await gigTitle(ctx, job)}”.`,
      link: "/app/client/jobs",
    });
    return null;
  },
});
