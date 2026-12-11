import { ConvexError, v } from "convex/values";
import type { RegisteredAction } from "convex/server";

import { internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { action, mutation, query } from "./_generated/server";
import { requireUser } from "./lib/auth";
import { notifyUser } from "./lib/notifications";

/**
 * Payment providers behind one small surface.
 *
 * Talivo never holds funds. Two ways money can be recorded as paid:
 *
 * - "mock" (default): `recordMockPayment` stamps the payment paid with a
 *   mock reference. Clearly a demo — no money moves anywhere.
 * - "paystack": when `PAYMENTS_ENABLED=true` and `PAYSTACK_SECRET_KEY` is
 *   set, the client is sent to Paystack checkout and the payment is only
 *   marked paid after Paystack confirms (verify action or webhook).
 *
 * The manual off-platform record in jobs.ts (`markPaymentPaid`) stays
 * available either way for settlements done outside any provider.
 * Internal callbacks shared with the actions and webhook live in
 * paymentCallbacks.ts.
 */

type ProviderMode = "mock" | "paystack";

function providerMode(): ProviderMode {
  const enabled = process.env.PAYMENTS_ENABLED === "true";
  const secret = (process.env.PAYSTACK_SECRET_KEY ?? "").trim();
  return enabled && secret !== "" ? "paystack" : "mock";
}

function siteUrl() {
  return (process.env.SITE_URL ?? "https://usetalivo.vercel.app").replace(
    /\/$/,
    "",
  );
}

/* ------------------------------------------------------------------ queries */

/** Which provider the client should use, for honest button labels in the UI. */
export const providerInfo = query({
  args: {},
  returns: v.object({
    provider: v.union(v.literal("mock"), v.literal("paystack")),
    label: v.string(),
  }),
  handler: async () => {
    const provider = providerMode();
    return {
      provider,
      label:
        provider === "paystack"
          ? "Paystack secure checkout"
          : "Mock provider (demo — no real money moves)",
    };
  },
});

/* ---------------------------------------------------------------- mutations */

/**
 * Mock provider: stamp the payment paid with a clearly-fake reference.
 * Only available while the mock provider is active — once Paystack keys
 * are configured the client must use real checkout instead.
 */
export const recordMockPayment = mutation({
  args: { jobId: v.id("jobs") },
  returns: v.null(),
  handler: async (ctx, args) => {
    if (providerMode() !== "mock") {
      throw new ConvexError({
        code: "INVALID_STATE",
        message:
          "Real payments are enabled. Use the Paystack checkout instead.",
      });
    }

    const user = await requireUser(ctx);
    const job = await ctx.db.get(args.jobId);
    if (job === null || job.clientId !== user._id) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "That job does not exist.",
      });
    }
    if (job.status === "cancelled") {
      throw new ConvexError({
        code: "INVALID_STATE",
        message: "This job was cancelled, so there is nothing to pay.",
      });
    }

    const payment = await ctx.db
      .query("payments")
      .withIndex("by_job", (q) => q.eq("jobId", job._id))
      .unique();
    if (payment === null) {
      throw new ConvexError({
        code: "INVALID_STATE",
        message: "This job has no payment record yet.",
      });
    }
    if (payment.status !== "pending") {
      throw new ConvexError({
        code: "INVALID_STATE",
        message: "This payment has already been recorded.",
      });
    }

    const now = Date.now();
    const providerRef = `mock_${payment._id.slice(0, 8)}_${now.toString(36)}`;
    await ctx.db.patch(payment._id, {
      status: "paid",
      provider: "mock",
      providerRef,
      paymentNote: "Mock payment — no real money moved.",
      paidAt: now,
      updatedAt: now,
    });
    await ctx.db.insert("auditLogs", {
      actorId: user._id,
      action: "payment.mock_paid",
      entityType: "payments",
      entityId: payment._id,
      metadata: { providerRef },
      createdAt: now,
    });

    const gig = await ctx.db.get(job.gigId);
    await notifyUser(ctx, {
      userId: job.workerId,
      type: "payment.paid",
      title: "Payment marked paid (mock)",
      body: `A mock payment for “${gig?.title ?? "your gig"}” was recorded. This is a demo provider — no real money moved.`,
      link: "/app/worker/jobs",
    });
    return null;
  },
});

/* ------------------------------------------------------------------- actions */

/**
 * Start a Paystack checkout for a pending payment. Returns the hosted
 * checkout URL; the payment is only marked paid after Paystack confirms
 * via verify or webhook.
 */
export const initializePaystack: RegisteredAction<
  "public",
  { paymentId: Id<"payments"> },
  Promise<{ authorizationUrl: string; reference: string }>
> = action({
  args: { paymentId: v.id("payments") },
  returns: v.object({
    authorizationUrl: v.string(),
    reference: v.string(),
  }),
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (identity === null) {
      throw new ConvexError({
        code: "UNAUTHENTICATED",
        message: "Sign in to continue.",
      });
    }
    const userId = identity.subject as Id<"users">;
    if (providerMode() !== "paystack") {
      throw new ConvexError({
        code: "INVALID_STATE",
        message:
          "Paystack is not configured yet. Use the mock provider or record an off-platform payment.",
      });
    }

    const checkout = await ctx.runQuery(
      internal.paymentCallbacks.loadCheckout,
      { paymentId: args.paymentId },
    );
    if (checkout === null || checkout.clientId !== userId) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "That payment does not exist.",
      });
    }
    if (checkout.status !== "pending") {
      throw new ConvexError({
        code: "INVALID_STATE",
        message: "This payment has already been recorded.",
      });
    }
    if (checkout.clientEmail === "") {
      throw new ConvexError({
        code: "INVALID_STATE",
        message: "Add your email to your profile before paying.",
      });
    }

    const reference =
      checkout.providerRef ?? `tv_${checkout.paymentId}_${Date.now()}`;
    if (checkout.providerRef === undefined) {
      await ctx.runMutation(internal.paymentCallbacks.setProviderRef, {
        paymentId: checkout.paymentId,
        providerRef: reference,
        provider: "paystack",
      });
    }

    const secret = process.env.PAYSTACK_SECRET_KEY ?? "";
    let response: Response;
    try {
      response = await fetch("https://api.paystack.co/transaction/initialize", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${secret}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: checkout.clientEmail,
          amount: checkout.amountKobo,
          reference,
          callback_url: `${siteUrl()}/app/client/jobs`,
          metadata: {
            paymentId: checkout.paymentId,
            jobId: checkout.jobId,
            custom_fields: [
              {
                display_name: "Talivo job payment",
                variable_name: "talivo_job",
                value: checkout.jobId,
              },
            ],
          },
        }),
      });
    } catch {
      throw new ConvexError({
        code: "PROVIDER_ERROR",
        message: "Could not reach Paystack. Please try again.",
      });
    }

    const data = (await response.json().catch(() => null)) as {
      status?: boolean;
      message?: string;
      data?: { authorization_url?: string; reference?: string };
    } | null;

    if (!response.ok || !data?.status || !data.data?.authorization_url) {
      throw new ConvexError({
        code: "PROVIDER_ERROR",
        message: data?.message
          ? `Paystack refused: ${data.message.slice(0, 160)}`
          : "Paystack refused this payment. Please try again.",
      });
    }

    return {
      authorizationUrl: data.data.authorization_url,
      reference: data.data.reference ?? reference,
    };
  },
});

/** Confirm a Paystack transaction after the client returns from checkout. */
export const verifyPaystack: RegisteredAction<
  "public",
  { reference: string },
  Promise<{ status: string }>
> = action({
  args: { reference: v.string() },
  returns: v.object({ status: v.string() }),
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (identity === null) {
      throw new ConvexError({
        code: "UNAUTHENTICATED",
        message: "Sign in to continue.",
      });
    }
    const userId = identity.subject as Id<"users">;

    const loaded = await ctx.runQuery(
      internal.paymentCallbacks.loadByProviderRef,
      { providerRef: args.reference },
    );
    if (loaded === null || loaded.clientId !== userId) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "That payment does not exist.",
      });
    }
    if (loaded.status !== "pending") {
      return { status: loaded.status };
    }

    const secret = process.env.PAYSTACK_SECRET_KEY ?? "";
    let response: Response;
    try {
      response = await fetch(
        `https://api.paystack.co/transaction/verify/${encodeURIComponent(args.reference)}`,
        { headers: { Authorization: `Bearer ${secret}` } },
      );
    } catch {
      throw new ConvexError({
        code: "PROVIDER_ERROR",
        message: "Could not reach Paystack. Please try again.",
      });
    }

    const data = (await response.json().catch(() => null)) as {
      status?: boolean;
      data?: { status?: string; amount?: number };
    } | null;

    const txStatus = data?.data?.status ?? "unknown";
    if (!response.ok || !data?.status) {
      return { status: txStatus };
    }
    if (txStatus === "success") {
      if (
        data.data?.amount !== undefined &&
        data.data.amount !== loaded.amountKobo
      ) {
        throw new ConvexError({
          code: "PROVIDER_ERROR",
          message: "The paid amount does not match this payment.",
        });
      }
      await ctx.runMutation(internal.paymentCallbacks.applyProviderSuccess, {
        providerRef: args.reference,
        provider: "paystack",
      });
      return { status: "success" };
    }
    return { status: txStatus };
  },
});
