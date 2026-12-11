import { v } from "convex/values";

import { components, internal } from "./_generated/api";
import {
  action,
  internalMutation,
  mutation,
} from "./_generated/server";

/* Keep this in sync with the password method's minimum (see
   `DEFAULT_MIN_PASSWORD_LENGTH` in @convex-dev/auth). */
const MIN_PASSWORD_LENGTH = 10;
const RESET_TTL_MS = 30 * 60 * 1000;
const RESET_COOLDOWN_MS = 60 * 1000;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function randomToken() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join(
    "",
  );
}

async function sha256(value: string) {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value),
  );
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

const resetResult = v.union(
  v.object({ success: v.literal(true) }),
  v.object({
    success: v.literal(false),
    error: v.union(
      v.literal("INVALID_TOKEN"),
      v.literal("PASSWORD_TOO_SHORT"),
      v.literal("PASSWORD_TOO_LONG"),
      v.literal("PASSWORD_HAS_SURROUNDING_WHITESPACE"),
      v.literal("PASSWORD_TOO_COMMON"),
      v.literal("UNKNOWN"),
    ),
  }),
);

/**
 * Start a password reset. Always reports success so the endpoint cannot be
 * used to discover which emails have accounts.
 *
 * Email is sent with Resend when RESEND_API_KEY and SITE_URL are configured.
 * In development, set ALLOW_DEV_RESET_LINKS=true to have the link returned to
 * the page instead (never enable that on a public deployment).
 */
export const requestPasswordReset = action({
  args: { email: v.string() },
  returns: v.object({ ok: v.literal(true), devUrl: v.optional(v.string()) }),
  handler: async (ctx, { email }) => {
    const normalized = email.trim().toLowerCase();
    if (normalized.length > 254 || !emailPattern.test(normalized)) {
      return { ok: true as const };
    }

    const account = await ctx.runQuery(internal.users.findForReset, {
      email: normalized,
    });
    if (account === null) return { ok: true as const };

    const token = randomToken();
    const tokenHash = await sha256(token);
    const created = await ctx.runMutation(
      internal.passwordReset.createReset,
      {
        userId: account.userId,
        tokenHash,
        expiresAt: Date.now() + RESET_TTL_MS,
      },
    );
    if (!created) return { ok: true as const };

    const siteUrl = (
      process.env.SITE_URL ?? "http://localhost:3000"
    ).replace(/\/$/, "");
    const resetUrl = `${siteUrl}/reset-password?token=${token}`;
    const apiKey = process.env.RESEND_API_KEY;

    if (apiKey) {
      const from =
        process.env.AUTH_FROM_EMAIL ?? "Talivo <onboarding@resend.dev>";
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [account.email],
          subject: "Reset your Talivo password",
          text: `Use this link to choose a new Talivo password. It expires in 30 minutes.\n\n${resetUrl}\n\nIf you did not ask for this, you can ignore this email.`,
          html: `<p>Use the link below to choose a new Talivo password. It expires in 30 minutes.</p><p><a href="${resetUrl}">Reset your password</a></p><p>If you did not ask for this, you can ignore this email.</p>`,
        }),
      });

      if (!response.ok) {
        console.error(
          "Resend rejected the password reset email:",
          response.status,
          await response.text(),
        );
      }

      return { ok: true as const };
    }

    if (process.env.ALLOW_DEV_RESET_LINKS === "true") {
      console.warn("Development password reset link:", resetUrl);
      return { ok: true as const, devUrl: resetUrl };
    }

    return { ok: true as const };
  },
});

/** Store a hashed reset token, with a small cooldown per account. */
export const createReset = internalMutation({
  args: {
    userId: v.id("users"),
    tokenHash: v.string(),
    expiresAt: v.number(),
  },
  returns: v.boolean(),
  handler: async (ctx, { userId, tokenHash, expiresAt }) => {
    const now = Date.now();
    const latest = await ctx.db
      .query("passwordResets")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .first();
    if (latest !== null && now - latest.createdAt < RESET_COOLDOWN_MS) {
      return false;
    }

    await ctx.db.insert("passwordResets", {
      userId,
      tokenHash,
      expiresAt,
      createdAt: now,
    });
    return true;
  },
});

/** Complete a reset: verify the token, replace the password, revoke sessions. */
export const resetPassword = mutation({
  args: { token: v.string(), newPassword: v.string() },
  returns: resetResult,
  handler: async (ctx, { token, newPassword }) => {
    const tokenHash = await sha256(token.trim());
    const record = await ctx.db
      .query("passwordResets")
      .withIndex("by_token", (q) => q.eq("tokenHash", tokenHash))
      .unique();

    if (
      record === null ||
      record.usedAt !== undefined ||
      record.expiresAt < Date.now()
    ) {
      return { success: false as const, error: "INVALID_TOKEN" as const };
    }

    const result = await ctx.runMutation(
      components.authPassword.public._internal_dangerous_setPassword,
      {
        userId: record.userId,
        password: newPassword,
        minimumLength: MIN_PASSWORD_LENGTH,
      },
    );

    if (!result.success) {
      const error = result.userError.error;
      if (
        error === "PASSWORD_TOO_SHORT" ||
        error === "PASSWORD_TOO_LONG" ||
        error === "PASSWORD_HAS_SURROUNDING_WHITESPACE" ||
        error === "PASSWORD_TOO_COMMON"
      ) {
        return { success: false as const, error };
      }
      return { success: false as const, error: "UNKNOWN" as const };
    }

    const sessions = await ctx.runQuery(
      components.auth.public.listSessions,
      { userId: record.userId },
    );
    if (sessions.length > 0) {
      await ctx.runMutation(components.auth.public.revokeSessions, {
        sessionIds: sessions.map((session) => session.sessionId),
      });
    }

    await ctx.db.patch(record._id, { usedAt: Date.now() });
    await ctx.db.insert("auditLogs", {
      actorId: record.userId,
      action: "password.reset",
      entityType: "users",
      entityId: record.userId,
      createdAt: Date.now(),
    });

    return { success: true as const };
  },
});
