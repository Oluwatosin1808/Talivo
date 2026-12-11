import type { Id } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";

/* In-app notifications are written inside the same mutation as the event
   that caused them, so a notification can never point at work that was
   rolled back. */

export async function notifyUser(
  ctx: MutationCtx,
  args: {
    userId: Id<"users">;
    type: string;
    title: string;
    body: string;
    link?: string;
  },
): Promise<void> {
  await ctx.db.insert("notifications", {
    userId: args.userId,
    type: args.type,
    title: args.title,
    body: args.body,
    link: args.link,
    createdAt: Date.now(),
  });
}
