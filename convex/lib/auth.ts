import { getAuthUserId } from "@convex-dev/auth/server";
import { ConvexError } from "convex/values";

import { components } from "../_generated/api";
import type { Doc } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";

const configuredAdminEmail = () =>
  (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();

/** True when this email is the configured admin bootstrap account. */
export function isBootstrapAdmin(email: string): boolean {
  const admin = configuredAdminEmail();
  return admin !== "" && email.trim().toLowerCase() === admin;
}

/** The signed-in app user, or null when the request has no valid session. */
export async function getUser(
  ctx: QueryCtx | MutationCtx,
): Promise<Doc<"users"> | null> {
  /* The access token identifies a session, not a user. Resolve the session to
     its owner so revoked sessions stop resolving immediately. */
  const userId = await getAuthUserId(ctx);
  if (userId === null) return null;

  const user = await ctx.db.get(userId);
  return user ?? null;
}

/** The signed-in app user. Throws a typed error when there is no session. */
export async function requireUser(
  ctx: QueryCtx | MutationCtx,
): Promise<Doc<"users">> {
  const user = await getUser(ctx);
  if (user === null) {
    throw new ConvexError({
      code: "UNAUTHENTICATED",
      message: "Sign in to continue.",
    });
  }
  return user;
}

/** The signed-in admin. Throws a typed error for everyone else. */
export async function requireAdmin(
  ctx: QueryCtx | MutationCtx,
): Promise<Doc<"users">> {
  const user = await requireUser(ctx);
  if (user.isAdmin) return user;

  const email =
    user.email ||
    (await ctx.runQuery(components.authUsername.public.getUsername, {
      userId: user._id,
    })) ||
    "";
  if (isBootstrapAdmin(email)) return user;

  throw new ConvexError({
    code: "FORBIDDEN",
    message: "You do not have access to this area.",
  });
}
