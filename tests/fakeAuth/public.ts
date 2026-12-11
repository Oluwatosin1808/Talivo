import { mutationGeneric, queryGeneric } from "convex/server";
import { v } from "convex/values";

/* Test-only stand-in for the Convex Auth core component's public module:
   implements the single `getSession` lookup `getAuthUserId` performs,
   backed by a plain sessions table the test seeds directly. Real password
   hashing (Argon2 WASM) cannot run under convex-test, and library auth
   code is not what these tests are verifying — marketplace logic is. */

export const getSession = queryGeneric({
  args: { sessionId: v.string() },
  returns: v.union(v.object({ userId: v.string() }), v.null()),
  handler: async (ctx, { sessionId }) => {
    const row = await ctx.db
      .query("sessions")
      .withIndex("by_session", (q) => q.eq("sessionId", sessionId))
      .unique();
    return row ? { userId: row.userId } : null;
  },
});

/** Test-only: insert a session row mapping a session id to an app user id. */
export const seedSession = mutationGeneric({
  args: { sessionId: v.string(), userId: v.string() },
  returns: v.null(),
  handler: async (ctx, args) => {
    await ctx.db.insert("sessions", args);
    return null;
  },
});
