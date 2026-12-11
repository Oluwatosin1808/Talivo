import { ConvexError, v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

import { components } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import {
  internalMutation,
  internalQuery,
  mutation,
  query,
} from "./_generated/server";
import { getUser, isBootstrapAdmin } from "./lib/auth";

const emptyUser = () => ({
  email: "",
  name: "",
  role: "worker" as const,
  isAdmin: false,
  onboardingComplete: false,
  createdAt: Date.now(),
  lastSeenAt: Date.now(),
});

/**
 * Convex Auth callback: runs once per account, before the username is stored.
 * The email is filled in by `syncIdentity` on the first authenticated request.
 *
 * `SIGNUPS_ENABLED` is the deployment-level switch for public account creation
 * (currently `true`). The gate lives in the callback, so a direct call to the
 * mutation that bypasses the UI is refused too.
 */
export const createUserPassword = internalMutation({
  args: {
    method: v.object({
      name: v.literal("usernamePassword"),
      profile: v.object({}),
    }),
  },
  returns: v.id("users"),
  handler: async (ctx) => {
    if (process.env.SIGNUPS_ENABLED !== "true") {
      throw new ConvexError({
        code: "SIGNUPS_CLOSED",
        message: "Sign-ups are not open yet. Join the waitlist to get access.",
      });
    }
    return await ctx.db.insert("users", emptyUser());
  },
});

/** Convex Auth callback: runs on every sign-in, including the first. */
export const onSignIn = internalMutation({
  args: {
    method: v.object({
      name: v.literal("usernamePassword"),
      profile: v.object({}),
    }),
    userId: v.id("users"),
  },
  returns: v.null(),
  handler: async (ctx, { userId }) => {
    await ctx.db.patch(userId, { lastSeenAt: Date.now() });
    return null;
  },
});

/**
 * Copy the email from the auth username onto the app user, and grant admin
 * access when it matches the configured bootstrap address. Safe to call on
 * every authenticated page load; it only writes when something changed.
 */
export const syncIdentity = mutation({
  args: {},
  returns: v.union(
    v.null(),
    v.object({
      email: v.string(),
      isAdmin: v.boolean(),
      onboardingComplete: v.boolean(),
    }),
  ),
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return null;

    const user = await ctx.db.get(userId);
    if (user === null) return null;

    const username = await ctx.runQuery(
      components.authUsername.public.getUsername,
      { userId },
    );
    const email = (username ?? "").trim().toLowerCase();
    const shouldBeAdmin = isBootstrapAdmin(email);

    const patch: {
      email?: string;
      isAdmin?: boolean;
      updatedAt?: number;
    } = {};

    if (email !== "" && user.email !== email) patch.email = email;
    if (shouldBeAdmin && !user.isAdmin) {
      patch.isAdmin = true;
      patch.updatedAt = Date.now();
      await ctx.db.insert("auditLogs", {
        actorId: user._id,
        action: "admin.bootstrap",
        entityType: "users",
        entityId: user._id,
        metadata: { email },
        createdAt: Date.now(),
      });
    }

    if (Object.keys(patch).length > 0) {
      await ctx.db.patch(user._id, patch);
    }

    return {
      email: patch.email ?? user.email,
      isAdmin: patch.isAdmin ?? user.isAdmin,
      onboardingComplete: user.onboardingComplete,
    };
  },
});

/** The signed-in account, with its profile presence flags. */
export const currentUser = query({
  args: {},
  handler: async (ctx) => {
    const user = await getUser(ctx);
    if (user === null) return null;

    const username = await ctx.runQuery(
      components.authUsername.public.getUsername,
      { userId: user._id },
    );
    const workerProfile = await ctx.db
      .query("workerProfiles")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .unique();
    const clientProfile = await ctx.db
      .query("clientProfiles")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .unique();

    return {
      ...user,
      email: user.email || username || "",
      isAdmin: user.isAdmin || isBootstrapAdmin(username ?? ""),
      hasWorkerProfile: workerProfile !== null,
      hasClientProfile: clientProfile !== null,
      workerProfile,
      clientProfile,
    };
  },
});

/** Resolve an account for the password-reset flow without exposing it. */
export const findForReset = internalQuery({
  args: { email: v.string() },
  returns: v.union(
    v.null(),
    v.object({ userId: v.id("users"), email: v.string() }),
  ),
  handler: async (ctx, { email }) => {
    const normalized = email.trim().toLowerCase();
    let user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", normalized))
      .unique();

    if (user === null) {
      const userId = await ctx.runQuery(
        components.authUsername.public.getUserIdByUsername,
        { username: normalized },
      );
      if (userId !== null) {
        user = await ctx.db.get(userId as Id<"users">);
      }
    }

    if (user === null) return null;
    return { userId: user._id, email: normalized };
  },
});

/** Manual escape hatch for operations: promote an existing account by email. */
export const grantAdminByEmail = internalMutation({
  args: { email: v.string() },
  returns: v.boolean(),
  handler: async (ctx, { email }) => {
    const normalized = email.trim().toLowerCase();
    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", normalized))
      .unique();
    if (user === null) return false;

    await ctx.db.patch(user._id, { isAdmin: true, updatedAt: Date.now() });
    await ctx.db.insert("auditLogs", {
      actorId: user._id,
      action: "admin.granted",
      entityType: "users",
      entityId: user._id,
      metadata: { email: normalized, source: "manual" },
      createdAt: Date.now(),
    });
    return true;
  },
});
