import { v } from "convex/values";
import { internalAction } from "./_generated/server";

/* Optional signup notification. This runs as a scheduled action so a mail
   provider outage can never fail — or roll back — a waitlist signup.
   Dormant until RESEND_API_KEY and WAITLIST_NOTIFY_EMAIL are set on the
   Convex deployment (`npx convex env set ...`). */
export const newSignup = internalAction({
  args: {
    email: v.string(),
    intent: v.union(v.literal("work"), v.literal("hire")),
  },
  handler: async (_ctx, { email, intent }) => {
    const apiKey = process.env.RESEND_API_KEY;
    const to = process.env.WAITLIST_NOTIFY_EMAIL;
    if (!apiKey || !to) return;

    const role = intent === "work" ? "looking for work" : "needs work done";

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.WAITLIST_FROM_EMAIL ?? "Talivo <onboarding@resend.dev>",
        to: [to],
        subject: "New Talivo waitlist signup",
        text: `${email} joined the waitlist — ${role}.`,
      }),
    });

    if (!response.ok) {
      console.error(
        "Resend rejected the waitlist notification:",
        response.status,
        await response.text(),
      );
    }
  },
});
