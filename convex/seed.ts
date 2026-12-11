import { v } from "convex/values";

import type { Id } from "./_generated/dataModel";
import { internalMutation } from "./_generated/server";

/**
 * Demo catalogue for previews: one clearly-labelled demo client with a
 * realistic open gig in each category. Idempotent — running it again when
 * the demo gigs already exist creates nothing. Remove with
 * `removeDemoData`. Demo gigs carry no applications, jobs, ratings or
 * reviews: only the postings themselves.
 *
 * Run it with: `npx convex run seed:seedDemoGigs --prod` (or without
 * `--prod` for dev). It is an internal mutation, so the public app can
 * never call it.
 */

const DEMO_EMAIL = "demo-client@talivo.live";
const DAY_MS = 24 * 60 * 60 * 1000;

type DemoGig = {
  title: string;
  description: string;
  category: string;
  skills: string[];
  location?: string;
  remote: boolean;
  budgetType: "fixed" | "daily";
  budgetMinKobo: number;
  budgetMaxKobo?: number;
  durationDays?: number;
  deadlineInDays: number;
};

const DEMO_GIGS: DemoGig[] = [
  {
    title: "Logo and brand kit for a new skincare label",
    description:
      "We are launching a small skincare brand and need a logo, colour palette and a simple brand sheet we can hand to a printer and a social media designer. Two concepts first, then final files in vector and PNG.",
    category: "Design & Creative",
    skills: ["Logo design", "Brand identity", "Illustrator"],
    remote: true,
    budgetType: "fixed",
    budgetMinKobo: 12_000_000,
    budgetMaxKobo: 18_000_000,
    durationDays: 5,
    deadlineInDays: 14,
  },
  {
    title: "Product photographer for a weekend shoot",
    description:
      "Half-day shoot in Yaba for 20 skincare and candle products on clean backgrounds plus a few lifestyle shots. You bring lighting; we provide the products and a shot list. Edited files within 48 hours.",
    category: "Photography & Video",
    skills: ["Product photography", "Lighting", "Photo editing"],
    location: "Yaba, Lagos",
    remote: false,
    budgetType: "fixed",
    budgetMinKobo: 8_500_000,
    durationDays: 1,
    deadlineInDays: 10,
  },
  {
    title: "Website copy for a fintech landing page",
    description:
      "Rewrite the hero, features and pricing sections of a payments landing page. Tone is plain and confident, no jargon. About 900 words total, delivered as a Google Doc with headline options.",
    category: "Writing & Content",
    skills: ["Copywriting", "Web copy", "Editing"],
    remote: true,
    budgetType: "fixed",
    budgetMinKobo: 9_500_000,
    budgetMaxKobo: 14_000_000,
    durationDays: 7,
    deadlineInDays: 12,
  },
  {
    title: "Ushers and registration crew for a two-day conference",
    description:
      "Need four ushers for registration, badge checks and attendee guidance at a 200-person conference in Abuja. Arrive 90 minutes before doors, smart black outfit, friendly manner with queues.",
    category: "Events & Hospitality",
    skills: ["Event support", "Customer service"],
    location: "Maitama, Abuja",
    remote: false,
    budgetType: "daily",
    budgetMinKobo: 2_500_000,
    durationDays: 2,
    deadlineInDays: 9,
  },
  {
    title: "30-day Instagram content calendar for a restaurant",
    description:
      "Plan and draft 30 days of Instagram posts for a Lekki restaurant: captions, hashtags, shot ideas and posting times. No photography needed — our team shoots from your calendar.",
    category: "Marketing & Social Media",
    skills: ["Social media", "Content planning", "Caption writing"],
    remote: true,
    budgetType: "fixed",
    budgetMinKobo: 15_000_000,
    durationDays: 30,
    deadlineInDays: 7,
  },
  {
    title: "Fix a slow WooCommerce checkout on a small store",
    description:
      "Our WooCommerce checkout takes 12+ seconds on mobile and loses orders. Find the bottleneck (likely plugins and unoptimised queries), fix it, and leave a short report. Store is on shared hosting.",
    category: "Technology & Development",
    skills: ["WooCommerce", "PHP", "Performance"],
    remote: true,
    budgetType: "fixed",
    budgetMinKobo: 20_000_000,
    budgetMaxKobo: 28_000_000,
    durationDays: 4,
    deadlineInDays: 16,
  },
  {
    title: "Virtual assistant for inbox and scheduling, three weeks",
    description:
      "Cover inbox triage, calendar scheduling and light data entry for a busy founder, roughly 4 hours a day Monday to Friday. Google Workspace experience needed; we provide templates and a daily checklist.",
    category: "Admin & Virtual Assistance",
    skills: ["Email management", "Scheduling", "Google Workspace"],
    remote: true,
    budgetType: "daily",
    budgetMinKobo: 3_000_000,
    durationDays: 15,
    deadlineInDays: 8,
  },
  {
    title: "Weekend moving help — 3-bedroom flat in Surulere",
    description:
      "Help move a 3-bedroom flat within Surulere on a Saturday morning: wrapping, carrying furniture down one flight, and loading a rented truck. Gloves and water provided; bring work shoes.",
    category: "Local Services",
    skills: ["Moving help", "Heavy lifting"],
    location: "Surulere, Lagos",
    remote: false,
    budgetType: "fixed",
    budgetMinKobo: 6_000_000,
    deadlineInDays: 6,
  },
];

export const seedDemoGigs = internalMutation({
  args: {},
  returns: v.object({
    clientId: v.id("users"),
    created: v.number(),
    total: v.number(),
  }),
  handler: async (ctx) => {
    const now = Date.now();

    let client = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", DEMO_EMAIL))
      .unique();

    if (client === null) {
      const userId = await ctx.db.insert("users", {
        email: DEMO_EMAIL,
        name: "Talivo Demo Client",
        role: "client",
        isAdmin: false,
        onboardingComplete: true,
        headline: "Demo listings account",
        location: "Lagos, Nigeria",
        createdAt: now,
        lastSeenAt: now,
      });
      await ctx.db.insert("clientProfiles", {
        userId,
        companyName: "Talivo Demo",
        companyType: "Demo listings",
        hireCategories: [...new Set(DEMO_GIGS.map((gig) => gig.category))],
        createdAt: now,
        updatedAt: now,
      });
      await ctx.db.insert("auditLogs", {
        actorId: userId,
        action: "seed.demo_client_created",
        entityType: "users",
        entityId: userId,
        metadata: { email: DEMO_EMAIL },
        createdAt: now,
      });
      client = (await ctx.db.get(userId))!;
    }

    const existing = await ctx.db
      .query("gigs")
      .withIndex("by_client", (q) => q.eq("clientId", client._id))
      .take(100);
    if (existing.length > 0) {
      return { clientId: client._id, created: 0, total: existing.length };
    }

    for (const demo of DEMO_GIGS) {
      const { deadlineInDays, ...fields } = demo;
      await ctx.db.insert("gigs", {
        ...fields,
        clientId: client._id,
        status: "open",
        applicationCount: 0,
        deadline: now + deadlineInDays * DAY_MS,
        createdAt: now,
        updatedAt: now,
        publishedAt: now,
      });
    }

    await ctx.db.insert("auditLogs", {
      actorId: client._id,
      action: "seed.demo_gigs_created",
      entityType: "gigs",
      entityId: client._id,
      metadata: { count: DEMO_GIGS.length },
      createdAt: now,
    });

    return {
      clientId: client._id as Id<"users">,
      created: DEMO_GIGS.length,
      total: DEMO_GIGS.length,
    };
  },
});

/** Remove the demo client and everything attached to it (gigs, their
    applications, notifications, reviews and profile). */
export const removeDemoData = internalMutation({
  args: {},
  returns: v.object({ gigsRemoved: v.number(), userRemoved: v.boolean() }),
  handler: async (ctx) => {
    const client = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", DEMO_EMAIL))
      .unique();
    if (client === null) return { gigsRemoved: 0, userRemoved: false };

    const gigs = await ctx.db
      .query("gigs")
      .withIndex("by_client", (q) => q.eq("clientId", client._id))
      .collect();

    for (const gig of gigs) {
      const applications = await ctx.db
        .query("applications")
        .withIndex("by_gig", (q) => q.eq("gigId", gig._id))
        .collect();
      for (const application of applications) {
        await ctx.db.delete(application._id);
      }
      await ctx.db.delete(gig._id);
    }

    const notifications = await ctx.db
      .query("notifications")
      .withIndex("by_user_created", (q) => q.eq("userId", client._id))
      .collect();
    for (const notification of notifications) {
      await ctx.db.delete(notification._id);
    }

    const reviews = await ctx.db
      .query("reviews")
      .withIndex("by_reviewee_created", (q) => q.eq("revieweeId", client._id))
      .collect();
    for (const review of reviews) {
      await ctx.db.delete(review._id);
    }

    const profile = await ctx.db
      .query("clientProfiles")
      .withIndex("by_user", (q) => q.eq("userId", client._id))
      .unique();
    if (profile !== null) await ctx.db.delete(profile._id);

    await ctx.db.delete(client._id);
    return { gigsRemoved: gigs.length, userRemoved: true };
  },
});
