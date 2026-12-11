/// <reference types="vite/client" />
import { registerUsername } from "@convex-dev/auth/components/username/test";
import { convexTest } from "convex-test";
import { defineSchema, defineTable, type FunctionReference } from "convex/server";
import { v } from "convex/values";
import { describe, expect, test } from "vitest";

import { api } from "../convex/_generated/api";
import type { Id } from "../convex/_generated/dataModel";
import schema from "../convex/schema";

const modules = import.meta.glob([
  "../convex/**/*.ts",
  "!../convex/http.ts",
  "!../convex/convex.config.ts",
]);

const fakeAuthModules = import.meta.glob("./fakeAuth/**/*.ts");
const fakeAuthSchema = defineSchema({
  sessions: defineTable({
    sessionId: v.string(),
    userId: v.string(),
  }).index("by_session", ["sessionId"]),
});

type SeedSessionRef = FunctionReference<
  "mutation",
  "public",
  { sessionId: string; userId: string },
  null
>;

type FakeAuthApi = { public: { seedSession: SeedSessionRef } };

function makeTest() {
  const t = convexTest(schema, modules);
  const authApi = t.registerComponent(
    "auth",
    fakeAuthSchema,
    fakeAuthModules,
  ) as unknown as FakeAuthApi;
  registerUsername(t);
  return { t, authApi };
}

type TestEnv = ReturnType<typeof makeTest>["t"];

async function seedUser(
  t: TestEnv,
  authApi: FakeAuthApi,
  args: { email: string; role: "worker" | "client" | "both" },
) {
  const userId = await t.run(async (ctx) =>
    ctx.db.insert("users", {
      email: args.email,
      name: "",
      role: args.role,
      isAdmin: false,
      onboardingComplete: false,
      createdAt: Date.now(),
      lastSeenAt: Date.now(),
    }),
  );
  const sessionId = `sess_${args.email.replace(/[^a-z0-9]/gi, "_")}`;
  await t.mutation(authApi.public.seedSession, {
    sessionId,
    userId: String(userId),
  });
  const authed = t.withIdentity({ subject: sessionId });
  return { authed, userId };
}

async function makeClient(t: TestEnv, authApi: FakeAuthApi, email: string) {
  const { authed, userId } = await seedUser(t, authApi, { email, role: "client" });
  await authed.mutation(api.onboarding.completeOnboarding, {
    name: "Client Tester",
    role: "client",
    location: "Lekki, Lagos",
    hireCategories: ["Photography & Video"],
  });
  return { authed, userId };
}

async function makeWorker(t: TestEnv, authApi: FakeAuthApi, email: string) {
  const { authed, userId } = await seedUser(t, authApi, { email, role: "worker" });
  await authed.mutation(api.onboarding.completeOnboarding, {
    name: "Worker Tester",
    role: "worker",
    location: "Lagos",
    headline: "Event photographer",
    skills: ["Photography", "Editing"],
    categories: ["Photography & Video"],
    availability: "Full-time",
  });
  return { authed, userId };
}

describe("marketplace flow (M3–M8)", () => {
  test("post gig → apply → accept → job → review → mock payment → admin", async () => {
    const { t, authApi } = makeTest();
    const client = await makeClient(t, authApi, "client@example.com");
    const worker = await makeWorker(t, authApi, "worker@example.com");

    // Client posts and publishes a gig.
    const gigId = await client.authed.mutation(api.gigs.createGig, {
      title: "Event photographer for a launch",
      description:
        "Photograph a one-day product launch in Lekki and deliver 30 edited photos within three days of the event.",
      category: "Photography & Video",
      skills: ["Photography"],
      location: "Lekki, Lagos",
      remote: false,
      budgetType: "fixed",
      budgetMinKobo: 4_500_000,
      publish: true,
    });

    // Worker applies; the client is notified.
    const applicationId = await worker.authed.mutation(
      api.applications.applyToGig,
      {
        gigId,
        pitch:
          "I have photographed three product launches this year and can deliver edited photos within two days.",
        proposedRateKobo: 4_000_000,
      },
    );
    const clientNotifications = await client.authed.query(
      api.notifications.mine,
      {},
    );
    expect(
      clientNotifications.some((n) => n.type === "application.submitted"),
    ).toBe(true);

    // Accepting creates the job, conversation and payment record.
    await client.authed.mutation(api.applications.setApplicationStatus, {
      applicationId,
      status: "accepted",
    });

    const workerJobs = await worker.authed.query(api.jobs.myJobs, {});
    expect(workerJobs).toHaveLength(1);
    expect(workerJobs[0].job.status).toBe("agreed");
    expect(workerJobs[0].job.agreedRateKobo).toBe(4_000_000);
    expect(workerJobs[0].payment?.status).toBe("pending");
    const jobId = workerJobs[0].job._id;

    // Reviews are locked until completion.
    await expect(
      client.authed.mutation(api.reviews.createReview, {
        jobId,
        rating: 5,
      }),
    ).rejects.toThrow();

    // Worker starts, submits; client sends back; worker resubmits.
    await worker.authed.mutation(api.jobs.startJob, { jobId });
    await worker.authed.mutation(api.jobs.submitJob, {
      jobId,
      deliveryNote: "First cut delivered in the shared folder.",
    });
    await client.authed.mutation(api.jobs.requestChanges, {
      jobId,
      note: "Please re-edit the second set with warmer tones.",
    });
    await worker.authed.mutation(api.jobs.submitJob, {
      jobId,
      deliveryNote: "Re-edited set uploaded.",
    });

    // Client confirms completion: completedJobs increments.
    await client.authed.mutation(api.jobs.completeJob, { jobId });
    const completed = await worker.authed.run(async (ctx) => {
      const profile = await ctx.db
        .query("workerProfiles")
        .withIndex("by_user", (q) => q.eq("userId", worker.userId))
        .unique();
      return profile?.completedJobs ?? null;
    });
    expect(completed).toBe(1);

    // Both parties review; a second review from the same person is refused.
    await client.authed.mutation(api.reviews.createReview, {
      jobId,
      rating: 5,
      comment: "Fast, careful work.",
    });
    await expect(
      client.authed.mutation(api.reviews.createReview, {
        jobId,
        rating: 1,
      }),
    ).rejects.toThrow();
    await worker.authed.mutation(api.reviews.createReview, {
      jobId,
      rating: 4,
    });

    // Public profile aggregates are derived from the rows above.
    const publicProfile = (await client.authed.query(
      api.profiles.getPublicProfile,
      { userId: worker.userId },
    ))!;
    expect(publicProfile.completedJobs).toBe(1);
    expect(publicProfile.rating).toEqual({ average: 5, count: 1 });

    const directory = await client.authed.query(api.profiles.listWorkers, {});
    expect(directory.map((w) => w.userId)).toContain(worker.userId);

    // Messaging inside the job conversation, with unread tracking.
    const conversationId = await worker.authed.query(
      api.messages.forApplication,
      { applicationId },
    );
    expect(conversationId).not.toBeNull();
    await worker.authed.mutation(api.messages.sendMessage, {
      conversationId: conversationId!,
      body: "The final folder is shared now.",
    });
    const clientConversations = await client.authed.query(
      api.messages.myConversations,
      {},
    );
    expect(
      clientConversations.reduce((sum, c) => sum + c.unreadCount, 0),
    ).toBe(1);
    await client.authed.mutation(api.messages.markRead, {
      conversationId: conversationId!,
    });

    // Mock payment provider: paid, then worker confirms receipt.
    const provider = await client.authed.query(api.payments.providerInfo, {});
    expect(provider.provider).toBe("mock");
    await client.authed.mutation(api.payments.recordMockPayment, { jobId });
    await worker.authed.mutation(api.jobs.confirmPaymentReceived, { jobId });

    const payment = await worker.authed.run(async (ctx) => {
      return await ctx.db
        .query("payments")
        .withIndex("by_job", (q) => q.eq("jobId", jobId))
        .unique();
    });
    expect(payment?.status).toBe("confirmed");
    expect(payment?.provider).toBe("mock");
    expect(payment?.providerRef).toMatch(/^mock_/);

    // Worker received notifications along the way.
    const workerNotifications = await worker.authed.query(
      api.notifications.mine,
      { limit: 50 },
    );
    const types = workerNotifications.map((n) => n.type);
    expect(types).toContain("application.accepted");
    expect(types).toContain("job.completed");
    expect(types).toContain("payment.paid");

    // The message notification went to the recipient (the client), not the sender.
    const clientTypes = (
      await client.authed.query(api.notifications.mine, { limit: 50 })
    ).map((n) => n.type);
    expect(clientTypes).toContain("message.received");

    // Admin surface: non-admins are refused, admins can moderate.
    await expect(client.authed.query(api.admin.stats, {})).rejects.toThrow();
    await t.run(async (ctx) => {
      await ctx.db.patch(client.userId as Id<"users">, { isAdmin: true });
    });
    const stats = await client.authed.query(api.admin.stats, {});
    expect(stats.users).toBeGreaterThanOrEqual(2);
    expect(stats.jobsCompleted).toBe(1);
    expect(stats.paymentsConfirmed).toBe(1);

    await client.authed.mutation(api.admin.setSuspended, {
      userId: worker.userId,
      suspended: true,
    });

    // A suspended worker can no longer apply.
    const gig2Id = await client.authed.mutation(api.gigs.createGig, {
      title: "Second shoot needed",
      description:
        "Another photographer needed for a follow-up shoot next week in Surulere.",
      category: "Photography & Video",
      skills: ["Photography"],
      location: "Surulere, Lagos",
      remote: false,
      budgetType: "fixed",
      budgetMinKobo: 3_000_000,
      publish: true,
    });
    await expect(
      worker.authed.mutation(api.applications.applyToGig, {
        gigId: gig2Id,
        pitch: "I can cover the follow-up shoot and deliver quickly.",
      }),
    ).rejects.toThrow(/suspended/);
  });
});
