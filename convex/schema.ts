import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

const accountRole = v.union(
  v.literal("worker"),
  v.literal("client"),
  v.literal("both"),
);

/* Core account record. Convex Auth owns credentials and sessions; this table
   owns the app user. `email` is copied from the auth username on every session
   sync so it can be indexed and used for admin checks. */
const users = defineTable({
  email: v.string(),
  name: v.string(),
  role: accountRole,
  isAdmin: v.boolean(),
  onboardingComplete: v.boolean(),
  headline: v.optional(v.string()),
  bio: v.optional(v.string()),
  location: v.optional(v.string()),
  phone: v.optional(v.string()),
  avatarUrl: v.optional(v.string()),
  createdAt: v.number(),
  lastSeenAt: v.optional(v.number()),
  updatedAt: v.optional(v.number()),
  /* Set by an admin to suspend the account. Suspended users keep their
     history but cannot post gigs or apply until reinstated. */
  suspendedAt: v.optional(v.number()),
}).index("by_email", ["email"]);

/* Worker-side profile, created during onboarding when the account can find
   work. Ratings are intentionally absent: they are derived from delivered jobs
   and reviews, never seeded. */
const workerProfiles = defineTable({
  userId: v.id("users"),
  skills: v.array(v.string()),
  categories: v.array(v.string()),
  availability: v.optional(v.string()),
  portfolioUrl: v.optional(v.string()),
  yearsExperience: v.optional(v.number()),
  completedJobs: v.number(),
  createdAt: v.number(),
  updatedAt: v.number(),
}).index("by_user", ["userId"]);

/* Client-side profile, created during onboarding when the account can post
   gigs. */
const clientProfiles = defineTable({
  userId: v.id("users"),
  companyName: v.optional(v.string()),
  companyType: v.optional(v.string()),
  website: v.optional(v.string()),
  hireCategories: v.array(v.string()),
  createdAt: v.number(),
  updatedAt: v.number(),
}).index("by_user", ["userId"]);

/* A gig posted by a client. Money is stored in kobo as whole numbers so no
   amount is ever rounded by floating point. `applicationCount` is a denormalised
   counter kept in step with the applications table inside the same mutation. */
const gigs = defineTable({
  clientId: v.id("users"),
  title: v.string(),
  description: v.string(),
  category: v.string(),
  skills: v.array(v.string()),
  location: v.optional(v.string()),
  remote: v.boolean(),
  budgetType: v.union(v.literal("fixed"), v.literal("daily")),
  budgetMinKobo: v.number(),
  budgetMaxKobo: v.optional(v.number()),
  durationDays: v.optional(v.number()),
  deadline: v.optional(v.number()),
  status: v.union(
    v.literal("draft"),
    v.literal("open"),
    v.literal("closed"),
    v.literal("filled"),
  ),
  applicationCount: v.number(),
  createdAt: v.number(),
  updatedAt: v.number(),
  publishedAt: v.optional(v.number()),
  closedAt: v.optional(v.number()),
})
  .index("by_client", ["clientId"])
  .index("by_status_created", ["status", "createdAt"])
  .index("by_category_created", ["category", "createdAt"]);

/* One person's application to one gig. `accepted` is the hand-off point:
   accepting creates the job, conversation and payment record below. */
const applications = defineTable({
  gigId: v.id("gigs"),
  workerId: v.id("users"),
  pitch: v.string(),
  proposedRateKobo: v.optional(v.number()),
  status: v.union(
    v.literal("submitted"),
    v.literal("shortlisted"),
    v.literal("accepted"),
    v.literal("declined"),
    v.literal("withdrawn"),
  ),
  createdAt: v.number(),
  updatedAt: v.number(),
})
  .index("by_gig", ["gigId"])
  .index("by_worker_created", ["workerId", "createdAt"])
  .index("by_gig_worker", ["gigId", "workerId"]);

/* The conversation between a client and the worker they accepted for a gig.
   One conversation per application. Read markers are per party so unread
   counts never need a per-message read table. */
const conversations = defineTable({
  gigId: v.id("gigs"),
  applicationId: v.id("applications"),
  clientId: v.id("users"),
  workerId: v.id("users"),
  clientLastReadAt: v.number(),
  workerLastReadAt: v.number(),
  createdAt: v.number(),
  updatedAt: v.number(),
})
  .index("by_application", ["applicationId"])
  .index("by_client_updated", ["clientId", "updatedAt"])
  .index("by_worker_updated", ["workerId", "updatedAt"]);

const messages = defineTable({
  conversationId: v.id("conversations"),
  senderId: v.id("users"),
  body: v.string(),
  createdAt: v.number(),
}).index("by_conversation_created", ["conversationId", "createdAt"]);

/* The agreed piece of work after an application is accepted. Its lifecycle
   (agreed → in progress → submitted → completed) is tracked here; money is
   tracked separately in `payments` and never moves through Talivo. */
const jobs = defineTable({
  gigId: v.id("gigs"),
  applicationId: v.id("applications"),
  clientId: v.id("users"),
  workerId: v.id("users"),
  agreedRateKobo: v.number(),
  status: v.union(
    v.literal("agreed"),
    v.literal("in_progress"),
    v.literal("submitted"),
    v.literal("completed"),
    v.literal("cancelled"),
  ),
  deliveryNote: v.optional(v.string()),
  changeRequestNote: v.optional(v.string()),
  cancelReason: v.optional(v.string()),
  createdAt: v.number(),
  updatedAt: v.number(),
  startedAt: v.optional(v.number()),
  submittedAt: v.optional(v.number()),
  completedAt: v.optional(v.number()),
  cancelledAt: v.optional(v.number()),
})
  .index("by_application", ["applicationId"])
  .index("by_worker_created", ["workerId", "createdAt"])
  .index("by_client_created", ["clientId", "createdAt"]);

/* An off-platform payment record for a job. Talivo does not hold, move or
   guarantee money: the client records that they paid (pending → paid) and
   the worker confirms receipt (paid → confirmed), giving both sides a
   shared trail of what was agreed and when it was settled elsewhere. */
const payments = defineTable({
  jobId: v.id("jobs"),
  clientId: v.id("users"),
  workerId: v.id("users"),
  amountKobo: v.number(),
  status: v.union(
    v.literal("pending"),
    v.literal("paid"),
    v.literal("confirmed"),
  ),
  paymentNote: v.optional(v.string()),
  /* How the payment was settled: "mock" for the demo provider, "paystack"
     when Paystack keys are configured, or absent for the manual
     off-platform record. `providerRef` is the provider's transaction
     reference, used by the Paystack webhook to match callbacks. */
  provider: v.optional(
    v.union(v.literal("mock"), v.literal("paystack"), v.literal("off_platform")),
  ),
  providerRef: v.optional(v.string()),
  createdAt: v.number(),
  updatedAt: v.number(),
  paidAt: v.optional(v.number()),
  confirmedAt: v.optional(v.number()),
})
  .index("by_job", ["jobId"])
  .index("by_provider_ref", ["providerRef"]);

/* In-app notifications. One row per recipient per event; the link points at
   the page where the event can be acted on. */
const notifications = defineTable({
  userId: v.id("users"),
  type: v.string(),
  title: v.string(),
  body: v.string(),
  link: v.optional(v.string()),
  readAt: v.optional(v.number()),
  createdAt: v.number(),
}).index("by_user_created", ["userId", "createdAt"]);

/* A rating left by one party about the other after a job completes. One
   review per reviewer per job. Averages are computed from these rows at
   read time, never stored or seeded. */
const reviews = defineTable({
  jobId: v.id("jobs"),
  reviewerId: v.id("users"),
  revieweeId: v.id("users"),
  rating: v.number(),
  comment: v.optional(v.string()),
  createdAt: v.number(),
})
  .index("by_reviewee_created", ["revieweeId", "createdAt"])
  .index("by_job_reviewer", ["jobId", "reviewerId"]);

/* Single-use password reset tokens. Only the SHA-256 hash is stored, so a
   database leak does not hand out working reset links. */
const passwordResets = defineTable({
  userId: v.id("users"),
  tokenHash: v.string(),
  expiresAt: v.number(),
  usedAt: v.optional(v.number()),
  createdAt: v.number(),
})
  .index("by_token", ["tokenHash"])
  .index("by_user", ["userId"]);

/* Append-only trail for privileged and state-changing actions. Keeping the
   actor optional lets us record system events too. */
const auditLogs = defineTable({
  actorId: v.optional(v.id("users")),
  action: v.string(),
  entityType: v.string(),
  entityId: v.optional(v.string()),
  metadata: v.optional(v.any()),
  createdAt: v.number(),
})
  .index("by_actor", ["actorId"])
  .index("by_created", ["createdAt"]);

export default defineSchema({
  waitlist: defineTable({
    email: v.string(),
    intent: v.union(v.literal("work"), v.literal("hire")),
    createdAt: v.number(),
  }).index("by_email", ["email"]),
  users,
  workerProfiles,
  clientProfiles,
  gigs,
  applications,
  conversations,
  messages,
  jobs,
  payments,
  notifications,
  reviews,
  passwordResets,
  auditLogs,
});
