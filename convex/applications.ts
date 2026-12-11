import { ConvexError, v } from "convex/values";

import type { Doc, Id } from "./_generated/dataModel";
import type { QueryCtx } from "./_generated/server";
import { mutation, query } from "./_generated/server";
import { requireUser } from "./lib/auth";
import { notifyUser } from "./lib/notifications";
import { boundedInt, requiredText } from "./lib/validation";

const MAX_PITCH = 1500;
const MIN_PITCH = 20;
const MAX_RATE_KOBO = 100_000_000 * 100;

function assertWorker(user: Doc<"users">) {
  if (user.suspendedAt !== undefined) {
    throw new ConvexError({
      code: "FORBIDDEN",
      message:
        "Your account is suspended, so you can't apply for gigs. Contact Talivo support if you think this is a mistake.",
    });
  }
  if (user.role !== "worker" && user.role !== "both") {
    throw new ConvexError({
      code: "FORBIDDEN",
      message:
        "Your account is set up to hire. Switch to finding work in Settings to apply for gigs.",
    });
  }
}

/** Public worker details attached to an application, never private contact data. */
async function workerSummary(ctx: QueryCtx, workerId: Id<"users">) {
  const user = await ctx.db.get(workerId);
  if (user === null) {
    return {
      name: "Talivo member",
      headline: null,
      location: null,
      skills: [] as string[],
      availability: null,
      yearsExperience: null,
      completedJobs: 0,
    };
  }
  const profile = await ctx.db
    .query("workerProfiles")
    .withIndex("by_user", (q) => q.eq("userId", workerId))
    .unique();

  return {
    name: user.name.trim() || "Talivo member",
    headline: user.headline ?? null,
    location: user.location ?? null,
    skills: profile?.skills ?? [],
    availability: profile?.availability ?? null,
    yearsExperience: profile?.yearsExperience ?? null,
    completedJobs: profile?.completedJobs ?? 0,
  };
}

/** A worker applies to one open gig. One application per person per gig. */
export const applyToGig = mutation({
  args: {
    gigId: v.id("gigs"),
    pitch: v.string(),
    proposedRateKobo: v.optional(v.number()),
  },
  returns: v.id("applications"),
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    assertWorker(user);

    if (!user.onboardingComplete) {
      throw new ConvexError({
        code: "PROFILE_INCOMPLETE",
        message: "Finish setting up your profile before you apply.",
      });
    }

    const profile = await ctx.db
      .query("workerProfiles")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .unique();
    if (profile === null) {
      throw new ConvexError({
        code: "PROFILE_INCOMPLETE",
        message: "Add your skills and availability before you apply.",
      });
    }

    const gig = await ctx.db.get(args.gigId);
    if (gig === null) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "That gig does not exist.",
      });
    }
    if (gig.clientId === user._id) {
      throw new ConvexError({
        code: "INVALID_INPUT",
        message: "You cannot apply to your own gig.",
      });
    }
    if (gig.status !== "open") {
      throw new ConvexError({
        code: "INVALID_STATE",
        message: "This gig is not accepting applications.",
      });
    }
    if (gig.deadline !== undefined && gig.deadline <= Date.now()) {
      throw new ConvexError({
        code: "INVALID_STATE",
        message: "The deadline for this gig has passed.",
      });
    }

    const existing = await ctx.db
      .query("applications")
      .withIndex("by_gig_worker", (q) =>
        q.eq("gigId", gig._id).eq("workerId", user._id),
      )
      .unique();
    if (existing !== null && existing.status !== "withdrawn") {
      throw new ConvexError({
        code: "ALREADY_APPLIED",
        message: "You have already applied to this gig.",
      });
    }

    const pitch = requiredText(args.pitch, MAX_PITCH, "a short pitch", MIN_PITCH);

    let proposedRateKobo: number | undefined;
    if (args.proposedRateKobo !== undefined && args.proposedRateKobo > 0) {
      proposedRateKobo = boundedInt(
        args.proposedRateKobo,
        100 * 100,
        MAX_RATE_KOBO,
        "Enter a rate between ₦100 and ₦100,000,000.",
      );
    }

    const now = Date.now();

    // A withdrawn application can be revived instead of stacking duplicates.
    if (existing !== null) {
      await ctx.db.patch(existing._id, {
        pitch,
        proposedRateKobo,
        status: "submitted",
        updatedAt: now,
      });
      await ctx.db.patch(gig._id, {
        applicationCount: gig.applicationCount + 1,
        updatedAt: now,
      });
      await ctx.db.insert("auditLogs", {
        actorId: user._id,
        action: "application.resubmitted",
        entityType: "applications",
        entityId: existing._id,
        createdAt: now,
      });
      await notifyUser(ctx, {
        userId: gig.clientId,
        type: "application.submitted",
        title: "New application",
        body: `${user.name.trim() || "A worker"} applied to “${gig.title}”.`,
        link: "/app/client/applicants",
      });
      return existing._id;
    }

    const applicationId = await ctx.db.insert("applications", {
      gigId: gig._id,
      workerId: user._id,
      pitch,
      proposedRateKobo,
      status: "submitted",
      createdAt: now,
      updatedAt: now,
    });
    await ctx.db.patch(gig._id, {
      applicationCount: gig.applicationCount + 1,
      updatedAt: now,
    });
    await ctx.db.insert("auditLogs", {
      actorId: user._id,
      action: "application.submitted",
      entityType: "applications",
      entityId: applicationId,
      metadata: { gigId: gig._id },
      createdAt: now,
    });
    await notifyUser(ctx, {
      userId: gig.clientId,
      type: "application.submitted",
      title: "New application",
      body: `${user.name.trim() || "A worker"} applied to “${gig.title}”.`,
      link: "/app/client/applicants",
    });

    return applicationId;
  },
});

/** Take back an application that has not been decided on yet. */
export const withdrawApplication = mutation({
  args: { applicationId: v.id("applications") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const application = await ctx.db.get(args.applicationId);
    if (application === null || application.workerId !== user._id) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "That application does not exist.",
      });
    }
    if (
      application.status !== "submitted" &&
      application.status !== "shortlisted"
    ) {
      throw new ConvexError({
        code: "INVALID_STATE",
        message: "This application can no longer be withdrawn.",
      });
    }

    const now = Date.now();
    await ctx.db.patch(application._id, {
      status: "withdrawn",
      updatedAt: now,
    });

    const gig = await ctx.db.get(application.gigId);
    if (gig !== null) {
      await ctx.db.patch(gig._id, {
        applicationCount: Math.max(0, gig.applicationCount - 1),
        updatedAt: now,
      });
    }

    await ctx.db.insert("auditLogs", {
      actorId: user._id,
      action: "application.withdrawn",
      entityType: "applications",
      entityId: application._id,
      createdAt: now,
    });

    return null;
  },
});

/** Everything this worker has applied to, newest first. */
export const myApplications = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    if (user.role !== "worker" && user.role !== "both") return [];

    const rows = await ctx.db
      .query("applications")
      .withIndex("by_worker_created", (q) => q.eq("workerId", user._id))
      .order("desc")
      .take(100);

    return await Promise.all(
      rows.map(async (application) => {
        const gig = await ctx.db.get(application.gigId);
        let clientName = "Talivo client";
        if (gig !== null) {
          const client = await ctx.db.get(gig.clientId);
          clientName = client?.name.trim() || clientName;
        }
        return { application, gig, clientName };
      }),
    );
  },
});

/**
 * Every application across this client's gigs. The applicants page groups and
 * filters these by gig and status on the client side.
 */
export const clientApplicants = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    if (user.role !== "client" && user.role !== "both") return [];

    const gigs = await ctx.db
      .query("gigs")
      .withIndex("by_client", (q) => q.eq("clientId", user._id))
      .collect();
    const byId = new Map(gigs.map((gig) => [gig._id, gig]));

    const rows = await Promise.all(
      gigs.map((gig) =>
        ctx.db
          .query("applications")
          .withIndex("by_gig", (q) => q.eq("gigId", gig._id))
          .collect(),
      ),
    );

    const flat = rows
      .flat()
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 200);

    return await Promise.all(
      flat.map(async (application) => {
        const gig = byId.get(application.gigId) ?? null;
        return {
          application,
          gig,
          worker: await workerSummary(ctx, application.workerId),
        };
      }),
    );
  },
});

/**
 * A client shortlists, declines or accepts an application.
 *
 * Accepting fills the gig, declines everyone else still in play, and creates
 * the job, conversation and payment record for the accepted pair.
 */
export const setApplicationStatus = mutation({
  args: {
    applicationId: v.id("applications"),
    status: v.union(
      v.literal("shortlisted"),
      v.literal("declined"),
      v.literal("accepted"),
    ),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    if (user.role !== "client" && user.role !== "both") {
      throw new ConvexError({
        code: "FORBIDDEN",
        message: "Only a client can review applications.",
      });
    }

    const application = await ctx.db.get(args.applicationId);
    if (application === null) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "That application does not exist.",
      });
    }

    const gig = await ctx.db.get(application.gigId);
    if (gig === null || gig.clientId !== user._id) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "That application does not belong to one of your gigs.",
      });
    }

    const now = Date.now();

    if (args.status === "accepted") {
      if (gig.status !== "open") {
        throw new ConvexError({
          code: "INVALID_STATE",
          message: "Reopen the gig before accepting an application.",
        });
      }
      if (
        application.status !== "submitted" &&
        application.status !== "shortlisted"
      ) {
        throw new ConvexError({
          code: "INVALID_STATE",
          message: "This application has already been decided.",
        });
      }

      const others = await ctx.db
        .query("applications")
        .withIndex("by_gig", (q) => q.eq("gigId", gig._id))
        .collect();

      for (const other of others) {
        if (other._id === application._id) continue;
        if (other.status === "submitted" || other.status === "shortlisted") {
          await ctx.db.patch(other._id, {
            status: "declined",
            updatedAt: now,
          });
          await notifyUser(ctx, {
            userId: other.workerId,
            type: "application.declined",
            title: "Gig filled",
            body: `“${gig.title}” has been filled by another applicant, so your application was not selected.`,
            link: "/app/worker/applications",
          });
        }
      }

      await ctx.db.patch(application._id, {
        status: "accepted",
        updatedAt: now,
      });
      await ctx.db.patch(gig._id, {
        status: "filled",
        closedAt: now,
        updatedAt: now,
      });

      // Accepting is the hand-off to a job: create the work record, the
      // conversation between the two parties, and the off-platform payment
      // record in the same transaction so the three can never drift apart.
      const agreedRateKobo =
        application.proposedRateKobo ?? gig.budgetMinKobo;
      const existingJob = await ctx.db
        .query("jobs")
        .withIndex("by_application", (q) =>
          q.eq("applicationId", application._id),
        )
        .unique();

      let jobId = existingJob?._id;
      if (existingJob === null) {
        jobId = await ctx.db.insert("jobs", {
          gigId: gig._id,
          applicationId: application._id,
          clientId: gig.clientId,
          workerId: application.workerId,
          agreedRateKobo,
          status: "agreed",
          createdAt: now,
          updatedAt: now,
        });
        await ctx.db.insert("conversations", {
          gigId: gig._id,
          applicationId: application._id,
          clientId: gig.clientId,
          workerId: application.workerId,
          clientLastReadAt: now,
          workerLastReadAt: now,
          createdAt: now,
          updatedAt: now,
        });
        await ctx.db.insert("payments", {
          jobId,
          clientId: gig.clientId,
          workerId: application.workerId,
          amountKobo: agreedRateKobo,
          status: "pending",
          createdAt: now,
          updatedAt: now,
        });
      }

      await ctx.db.insert("auditLogs", {
        actorId: user._id,
        action: "application.accepted",
        entityType: "applications",
        entityId: application._id,
        metadata: { gigId: gig._id, workerId: application.workerId, jobId },
        createdAt: now,
      });
      await notifyUser(ctx, {
        userId: application.workerId,
        type: "application.accepted",
        title: "You got the gig",
        body: `Your application for “${gig.title}” was accepted. The job is ready in your workspace.`,
        link: "/app/worker/jobs",
      });
      return null;
    }

    if (
      application.status !== "submitted" &&
      application.status !== "shortlisted"
    ) {
      throw new ConvexError({
        code: "INVALID_STATE",
        message: "This application has already been decided.",
      });
    }

    await ctx.db.patch(application._id, {
      status: args.status,
      updatedAt: now,
    });
    await ctx.db.insert("auditLogs", {
      actorId: user._id,
      action: `application.${args.status}`,
      entityType: "applications",
      entityId: application._id,
      metadata: { gigId: gig._id },
      createdAt: now,
    });
    await notifyUser(ctx, {
      userId: application.workerId,
      type:
        args.status === "shortlisted"
          ? "application.shortlisted"
          : "application.declined",
      title:
        args.status === "shortlisted" ? "You were shortlisted" : "Not selected",
      body:
        args.status === "shortlisted"
          ? `You are on the shortlist for “${gig.title}”. The client will decide soon.`
          : `Your application for “${gig.title}” was not selected this time.`,
      link: "/app/worker/applications",
    });

    return null;
  },
});

/** Used by the gig detail page to show the client's decision count. */
export const countsForGig = query({
  args: { gigId: v.id("gigs") },
  returns: v.object({
    submitted: v.number(),
    shortlisted: v.number(),
    accepted: v.number(),
  }),
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const gig = await ctx.db.get(args.gigId);
    if (gig === null || gig.clientId !== user._id) {
      return { submitted: 0, shortlisted: 0, accepted: 0 };
    }
    const rows = await ctx.db
      .query("applications")
      .withIndex("by_gig", (q) => q.eq("gigId", gig._id))
      .collect();
    return {
      submitted: rows.filter((row) => row.status === "submitted").length,
      shortlisted: rows.filter((row) => row.status === "shortlisted").length,
      accepted: rows.filter((row) => row.status === "accepted").length,
    };
  },
});
