import { ConvexError, v } from "convex/values";

import type { Doc, Id } from "./_generated/dataModel";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import { mutation, query } from "./_generated/server";
import { requireUser } from "./lib/auth";
import { GIG_CATEGORIES, isGigCategory } from "./lib/categories";
import {
  boundedInt,
  cleanList,
  cleanText,
  requiredText,
} from "./lib/validation";

const budgetType = v.union(v.literal("fixed"), v.literal("daily"));

const MAX_TITLE = 90;
const MIN_TITLE = 4;
const MAX_DESCRIPTION = 4000;
const MIN_DESCRIPTION = 20;
const MIN_AMOUNT_KOBO = 100 * 100; // ₦100
const MAX_AMOUNT_KOBO = 100_000_000 * 100; // ₦100m

function assertClient(user: Doc<"users">) {
  if (user.suspendedAt !== undefined) {
    throw new ConvexError({
      code: "FORBIDDEN",
      message:
        "Your account is suspended, so you can't post gigs. Contact Talivo support if you think this is a mistake.",
    });
  }
  if (user.role !== "client" && user.role !== "both") {
    throw new ConvexError({
      code: "FORBIDDEN",
      message:
        "Your account is set up to find work. Switch to hiring in Settings to post a gig.",
    });
  }
}

/** What the rest of the app is allowed to know about a client. */
async function clientSummary(ctx: QueryCtx | MutationCtx, clientId: Id<"users">) {
  const user = await ctx.db.get(clientId);
  if (user === null) {
    return { name: "Talivo client", companyName: null, location: null };
  }
  const profile = await ctx.db
    .query("clientProfiles")
    .withIndex("by_user", (q) => q.eq("userId", clientId))
    .unique();
  return {
    name: user.name.trim() || "Talivo client",
    companyName: profile?.companyName ?? null,
    location: user.location ?? null,
  };
}

/** Shared validation for create and update so both paths accept the same gig. */
function readGigInput(args: {
  title: string;
  description: string;
  category: string;
  skills?: string[];
  location?: string;
  remote: boolean;
  budgetType: "fixed" | "daily";
  budgetMinKobo: number;
  budgetMaxKobo?: number;
  durationDays?: number;
  deadline?: number;
}) {
  const title = requiredText(args.title, MAX_TITLE, "a title", MIN_TITLE);
  const description = requiredText(
    args.description,
    MAX_DESCRIPTION,
    "a description",
    MIN_DESCRIPTION,
  );

  if (!isGigCategory(args.category)) {
    throw new ConvexError({
      code: "INVALID_INPUT",
      message: "Choose a category for the gig.",
    });
  }

  const skills = cleanList(args.skills, 10, 40);
  const location = cleanText(args.location, 80);

  if (!args.remote && location === undefined) {
    throw new ConvexError({
      code: "INVALID_INPUT",
      message: "Add a location, or mark the gig as remote.",
    });
  }

  const budgetMinKobo = boundedInt(
    args.budgetMinKobo,
    MIN_AMOUNT_KOBO,
    MAX_AMOUNT_KOBO,
    `Enter a budget between ₦100 and ₦100,000,000.`,
  );

  let budgetMaxKobo: number | undefined;
  if (args.budgetMaxKobo !== undefined && args.budgetMaxKobo > 0) {
    budgetMaxKobo = boundedInt(
      args.budgetMaxKobo,
      budgetMinKobo,
      MAX_AMOUNT_KOBO,
      "The top of the budget must be at least the starting amount.",
    );
  }

  let durationDays: number | undefined;
  if (args.durationDays !== undefined && args.durationDays > 0) {
    durationDays = boundedInt(
      args.durationDays,
      1,
      365,
      "A gig can run for between 1 and 365 days.",
    );
  }

  let deadline: number | undefined;
  if (args.deadline !== undefined && args.deadline > 0) {
    if (args.deadline <= Date.now()) {
      throw new ConvexError({
        code: "INVALID_INPUT",
        message: "Choose a deadline in the future.",
      });
    }
    deadline = args.deadline;
  }

  return {
    title,
    description,
    category: args.category,
    skills,
    location,
    remote: args.remote,
    budgetType: args.budgetType,
    budgetMinKobo,
    budgetMaxKobo,
    durationDays,
    deadline,
  };
}

/**
 * Publish a gig, or keep it as a draft the client can finish later. The role is
 * checked here rather than in the UI so a direct call is refused too.
 */
export const createGig = mutation({
  args: {
    title: v.string(),
    description: v.string(),
    category: v.string(),
    skills: v.optional(v.array(v.string())),
    location: v.optional(v.string()),
    remote: v.boolean(),
    budgetType,
    budgetMinKobo: v.number(),
    budgetMaxKobo: v.optional(v.number()),
    durationDays: v.optional(v.number()),
    deadline: v.optional(v.number()),
    publish: v.boolean(),
  },
  returns: v.id("gigs"),
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    assertClient(user);

    const fields = readGigInput(args);
    const now = Date.now();
    const status = args.publish ? "open" : "draft";

    const gigId = await ctx.db.insert("gigs", {
      ...fields,
      clientId: user._id,
      status,
      applicationCount: 0,
      createdAt: now,
      updatedAt: now,
      ...(status === "open" ? { publishedAt: now } : {}),
    });

    await ctx.db.insert("auditLogs", {
      actorId: user._id,
      action: args.publish ? "gig.published" : "gig.drafted",
      entityType: "gigs",
      entityId: gigId,
      metadata: { category: fields.category, budgetMinKobo: fields.budgetMinKobo },
      createdAt: now,
    });

    return gigId;
  },
});

/**
 * Edit a gig. Drafts can always be edited. Open gigs can be edited too, but the
 * change is recorded, so changing the price after applications arrive leaves a
 * trail.
 */
export const updateGig = mutation({
  args: {
    gigId: v.id("gigs"),
    title: v.string(),
    description: v.string(),
    category: v.string(),
    skills: v.optional(v.array(v.string())),
    location: v.optional(v.string()),
    remote: v.boolean(),
    budgetType,
    budgetMinKobo: v.number(),
    budgetMaxKobo: v.optional(v.number()),
    durationDays: v.optional(v.number()),
    deadline: v.optional(v.number()),
    publish: v.optional(v.boolean()),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    assertClient(user);

    const gig = await ctx.db.get(args.gigId);
    if (gig === null || gig.clientId !== user._id) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "That gig does not exist.",
      });
    }
    if (gig.status === "filled" || gig.status === "closed") {
      throw new ConvexError({
        code: "INVALID_STATE",
        message: "Reopen the gig before editing it.",
      });
    }

    const fields = readGigInput(args);
    const now = Date.now();
    const publish = args.publish === true && gig.status === "draft";

    await ctx.db.patch(gig._id, {
      ...fields,
      updatedAt: now,
      ...(publish ? { status: "open" as const, publishedAt: now } : {}),
    });

    await ctx.db.insert("auditLogs", {
      actorId: user._id,
      action: "gig.updated",
      entityType: "gigs",
      entityId: gig._id,
      metadata: {
        status: publish ? "open" : gig.status,
        budgetMinKobo: fields.budgetMinKobo,
        applications: gig.applicationCount,
      },
      createdAt: now,
    });

    return null;
  },
});

/** Open or close a gig. Filling a gig happens by accepting an application. */
export const setGigStatus = mutation({
  args: {
    gigId: v.id("gigs"),
    status: v.union(v.literal("open"), v.literal("closed")),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    assertClient(user);

    const gig = await ctx.db.get(args.gigId);
    if (gig === null || gig.clientId !== user._id) {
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
    if (gig.status === args.status) return null;

    if (args.status === "open") {
      if (gig.deadline !== undefined && gig.deadline <= Date.now()) {
        throw new ConvexError({
          code: "INVALID_INPUT",
          message: "This gig's deadline has passed. Edit it before reopening.",
        });
      }
    }

    const now = Date.now();
    await ctx.db.patch(gig._id, {
      status: args.status,
      updatedAt: now,
      ...(args.status === "open"
        ? { publishedAt: gig.publishedAt ?? now }
        : { closedAt: now }),
    });

    await ctx.db.insert("auditLogs", {
      actorId: user._id,
      action: args.status === "open" ? "gig.reopened" : "gig.closed",
      entityType: "gigs",
      entityId: gig._id,
      createdAt: now,
    });

    return null;
  },
});

/** Remove a draft that never went out. Posted gigs are closed, not deleted. */
export const deleteGig = mutation({
  args: { gigId: v.id("gigs") },
  returns: v.null(),
  handler: async (ctx, { gigId }) => {
    const user = await requireUser(ctx);
    const gig = await ctx.db.get(gigId);
    if (gig === null || gig.clientId !== user._id) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "That gig does not exist.",
      });
    }
    if (gig.status !== "draft" || gig.applicationCount > 0) {
      throw new ConvexError({
        code: "INVALID_STATE",
        message: "Only drafts with no applicants can be deleted.",
      });
    }

    await ctx.db.delete(gig._id);
    await ctx.db.insert("auditLogs", {
      actorId: user._id,
      action: "gig.deleted",
      entityType: "gigs",
      entityId: gig._id,
      createdAt: Date.now(),
    });
    return null;
  },
});

/** Every gig this client has posted, draft to filled. */
export const myGigs = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    if (user.role !== "client" && user.role !== "both") return [];

    const gigs = await ctx.db
      .query("gigs")
      .withIndex("by_client", (q) => q.eq("clientId", user._id))
      .collect();

    return gigs.sort((a, b) => b.createdAt - a.createdAt);
  },
});

/** Open gigs for the feed, newest first, with the client's public details. */
export const openGigs = query({
  args: {
    category: v.optional(v.string()),
    search: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    await requireUser(ctx);

    const limit = Math.min(Math.max(args.limit ?? 30, 1), 50);
    const category =
      args.category !== undefined && isGigCategory(args.category)
        ? args.category
        : undefined;
    const search = (args.search ?? "").trim().toLowerCase();
    const now = Date.now();

    const rows = await ctx.db
      .query("gigs")
      .withIndex("by_status_created", (q) => q.eq("status", "open"))
      .order("desc")
      .take(150);

    const filtered = rows.filter((gig) => {
      if (gig.deadline !== undefined && gig.deadline <= now) return false;
      if (category !== undefined && gig.category !== category) return false;
      if (search === "") return true;
      const haystack = [
        gig.title,
        gig.description,
        gig.category,
        gig.location ?? "",
        ...gig.skills,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(search);
    });

    const page = filtered.slice(0, limit);
    return await Promise.all(
      page.map(async (gig) => ({
        ...gig,
        client: await clientSummary(ctx, gig.clientId),
      })),
    );
  },
});

/**
 * One gig with everything the viewer needs: the client's public details, the
 * viewer's own application (if any) and whether the viewer owns the gig.
 * Drafts and closed gigs are only visible to their owner.
 */
export const getGig = query({
  args: { gigId: v.id("gigs") },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const gig = await ctx.db.get(args.gigId);
    if (gig === null) return null;

    const isOwner = gig.clientId === user._id;
    if (!isOwner && gig.status !== "open") return null;

    const client = await clientSummary(ctx, gig.clientId);
    const viewerApplication = await ctx.db
      .query("applications")
      .withIndex("by_gig_worker", (q) =>
        q.eq("gigId", gig._id).eq("workerId", user._id),
      )
      .unique();

    return {
      ...gig,
      client,
      isOwner,
      viewerApplication,
      canApply:
        !isOwner &&
        gig.status === "open" &&
        (gig.deadline === undefined || gig.deadline > Date.now()),
    };
  },
});

/** Small public list used by the gig form and filters. */
export const categories = query({
  args: {},
  returns: v.array(v.string()),
  handler: async () => [...GIG_CATEGORIES],
});
