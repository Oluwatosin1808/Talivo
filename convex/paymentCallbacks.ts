import { v } from "convex/values";

import type { Doc } from "./_generated/dataModel";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import { internalMutation, internalQuery } from "./_generated/server";
import { notifyUser } from "./lib/notifications";

/**
 * Internal payment callbacks shared by the Paystack actions (payments.ts)
 * and the webhook (http.ts). Kept in their own module so the public actions
 * don't create a type-inference cycle with their internal helpers.
 */

async function paymentByProviderRef(
  ctx: QueryCtx | MutationCtx,
  providerRef: string,
): Promise<Doc<"payments"> | null> {
  return await ctx.db
    .query("payments")
    .withIndex("by_provider_ref", (q) => q.eq("providerRef", providerRef))
    .unique();
}

export const loadCheckout = internalQuery({
  args: { paymentId: v.id("payments") },
  returns: v.union(
    v.null(),
    v.object({
      paymentId: v.id("payments"),
      jobId: v.id("jobs"),
      clientId: v.id("users"),
      amountKobo: v.number(),
      status: v.union(
        v.literal("pending"),
        v.literal("paid"),
        v.literal("confirmed"),
      ),
      providerRef: v.optional(v.string()),
      clientEmail: v.string(),
    }),
  ),
  handler: async (ctx, args) => {
    const payment = await ctx.db.get(args.paymentId);
    if (payment === null) return null;
    const client = await ctx.db.get(payment.clientId);
    return {
      paymentId: payment._id,
      jobId: payment.jobId,
      clientId: payment.clientId,
      amountKobo: payment.amountKobo,
      status: payment.status,
      providerRef: payment.providerRef,
      clientEmail: client?.email ?? "",
    };
  },
});

export const loadByProviderRef = internalQuery({
  args: { providerRef: v.string() },
  returns: v.union(
    v.null(),
    v.object({
      paymentId: v.id("payments"),
      jobId: v.id("jobs"),
      clientId: v.id("users"),
      amountKobo: v.number(),
      status: v.union(
        v.literal("pending"),
        v.literal("paid"),
        v.literal("confirmed"),
      ),
    }),
  ),
  handler: async (ctx, args) => {
    const payment = await paymentByProviderRef(ctx, args.providerRef);
    if (payment === null) return null;
    return {
      paymentId: payment._id,
      jobId: payment.jobId,
      clientId: payment.clientId,
      amountKobo: payment.amountKobo,
      status: payment.status,
    };
  },
});

export const setProviderRef = internalMutation({
  args: {
    paymentId: v.id("payments"),
    providerRef: v.string(),
    provider: v.union(v.literal("mock"), v.literal("paystack")),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    await ctx.db.patch(args.paymentId, {
      provider: args.provider,
      providerRef: args.providerRef,
      updatedAt: Date.now(),
    });
    return null;
  },
});

/** Idempotently mark a payment paid from a provider callback. */
export const applyProviderSuccess = internalMutation({
  args: {
    providerRef: v.string(),
    provider: v.union(v.literal("mock"), v.literal("paystack")),
  },
  returns: v.boolean(),
  handler: async (ctx, args) => {
    const payment = await paymentByProviderRef(ctx, args.providerRef);
    if (payment === null) return false;
    if (payment.status !== "pending") return true;

    const now = Date.now();
    await ctx.db.patch(payment._id, {
      status: "paid",
      provider: args.provider,
      paidAt: now,
      updatedAt: now,
    });
    await ctx.db.insert("auditLogs", {
      actorId: payment.clientId,
      action: "payment.provider_paid",
      entityType: "payments",
      entityId: payment._id,
      metadata: { provider: args.provider, providerRef: args.providerRef },
      createdAt: now,
    });
    const job = await ctx.db.get(payment.jobId);
    const gig = job ? await ctx.db.get(job.gigId) : null;
    await notifyUser(ctx, {
      userId: payment.workerId,
      type: "payment.paid",
      title: "Payment received",
      body: `Payment for “${gig?.title ?? "your gig"}” was completed via ${args.provider === "paystack" ? "Paystack" : "the mock provider"}. Please confirm receipt.`,
      link: "/app/worker/jobs",
    });
    return true;
  },
});
