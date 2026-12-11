import { ConvexError, v } from "convex/values";

import type { Doc, Id } from "./_generated/dataModel";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import { mutation, query } from "./_generated/server";
import { requireUser } from "./lib/auth";
import { notifyUser } from "./lib/notifications";
import { requiredText } from "./lib/validation";

const MAX_BODY = 2000;
const LIST_LIMIT = 50;
const THREAD_LIMIT = 200;

/** Public display name for the other party in a conversation. */
async function partySummary(ctx: QueryCtx | MutationCtx, userId: Id<"users">) {
  const user = await ctx.db.get(userId);
  if (user === null) {
    return { name: "Talivo member", headline: null as string | null };
  }
  return {
    name: user.name.trim() || "Talivo member",
    headline: user.headline ?? null,
  };
}

/** Load a conversation only if the signed-in user is one of its two parties. */
async function loadConversation(
  ctx: QueryCtx | MutationCtx,
  conversationId: Id<"conversations">,
  userId: Id<"users">,
): Promise<{ conversation: Doc<"conversations">; viewerIsClient: boolean } | null> {
  const conversation = await ctx.db.get(conversationId);
  if (conversation === null) return null;
  if (conversation.clientId === userId) {
    return { conversation, viewerIsClient: true };
  }
  if (conversation.workerId === userId) {
    return { conversation, viewerIsClient: false };
  }
  return null;
}

function notFound() {
  return new ConvexError({
    code: "NOT_FOUND",
    message: "That conversation does not exist.",
  });
}

/**
 * Every conversation this user is part of, most recently active first, with
 * the other party, the gig, the last message and an unread count.
 */
export const myConversations = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);

    const asClient = await ctx.db
      .query("conversations")
      .withIndex("by_client_updated", (q) => q.eq("clientId", user._id))
      .order("desc")
      .take(LIST_LIMIT);
    const asWorker = await ctx.db
      .query("conversations")
      .withIndex("by_worker_updated", (q) => q.eq("workerId", user._id))
      .order("desc")
      .take(LIST_LIMIT);

    const merged = [...asClient, ...asWorker]
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, LIST_LIMIT);

    return await Promise.all(
      merged.map(async (conversation) => {
        const viewerIsClient = conversation.clientId === user._id;
        const otherId = viewerIsClient
          ? conversation.workerId
          : conversation.clientId;
        const lastReadAt = viewerIsClient
          ? conversation.clientLastReadAt
          : conversation.workerLastReadAt;

        const [otherParty, gig, recent] = await Promise.all([
          partySummary(ctx, otherId),
          ctx.db.get(conversation.gigId),
          ctx.db
            .query("messages")
            .withIndex("by_conversation_created", (q) =>
              q.eq("conversationId", conversation._id),
            )
            .order("desc")
            .take(50),
        ]);

        return {
          conversation,
          gigTitle: gig?.title ?? "Gig",
          otherParty,
          lastMessage: recent[0] ?? null,
          unreadCount: recent.filter(
            (message) =>
              message.senderId !== user._id && message.createdAt > lastReadAt,
          ).length,
        };
      }),
    );
  },
});

/** One conversation with its thread, for a participant only. */
export const getConversation = query({
  args: { conversationId: v.id("conversations") },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const loaded = await loadConversation(ctx, args.conversationId, user._id);
    if (loaded === null) return null;

    const { conversation, viewerIsClient } = loaded;
    const otherId = viewerIsClient
      ? conversation.workerId
      : conversation.clientId;

    const [otherParty, gig, messages] = await Promise.all([
      partySummary(ctx, otherId),
      ctx.db.get(conversation.gigId),
      ctx.db
        .query("messages")
        .withIndex("by_conversation_created", (q) =>
          q.eq("conversationId", conversation._id),
        )
        .order("asc")
        .take(THREAD_LIMIT),
    ]);

    return { conversation, gig, otherParty, messages, viewerIsClient };
  },
});

/** The conversation attached to an application, for linking from job pages. */
export const forApplication = query({
  args: { applicationId: v.id("applications") },
  returns: v.union(v.id("conversations"), v.null()),
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const conversation = await ctx.db
      .query("conversations")
      .withIndex("by_application", (q) => q.eq("applicationId", args.applicationId))
      .unique();
    if (conversation === null) return null;
    if (
      conversation.clientId !== user._id &&
      conversation.workerId !== user._id
    ) {
      return null;
    }
    return conversation._id;
  },
});

/** Send a message in a conversation the signed-in user is part of. */
export const sendMessage = mutation({
  args: { conversationId: v.id("conversations"), body: v.string() },
  returns: v.id("messages"),
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const loaded = await loadConversation(ctx, args.conversationId, user._id);
    if (loaded === null) throw notFound();

    const body = requiredText(args.body, MAX_BODY, "a message");
    const now = Date.now();

    const messageId = await ctx.db.insert("messages", {
      conversationId: args.conversationId,
      senderId: user._id,
      body,
      createdAt: now,
    });

    // Sending counts as reading: clear the sender's own unread marker.
    await ctx.db.patch(loaded.conversation._id, {
      updatedAt: now,
      ...(loaded.viewerIsClient
        ? { clientLastReadAt: now }
        : { workerLastReadAt: now }),
    });

    const otherId = loaded.viewerIsClient
      ? loaded.conversation.workerId
      : loaded.conversation.clientId;
    const gig = await ctx.db.get(loaded.conversation.gigId);
    await notifyUser(ctx, {
      userId: otherId,
      type: "message.received",
      title: "New message",
      body: `${user.name.trim() || "The other party"} messaged about “${gig?.title ?? "your gig"}”.`,
      link: "/app/messages",
    });

    return messageId;
  },
});

/** Mark everything in a conversation as read by the signed-in user. */
export const markRead = mutation({
  args: { conversationId: v.id("conversations") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const loaded = await loadConversation(ctx, args.conversationId, user._id);
    if (loaded === null) throw notFound();

    await ctx.db.patch(loaded.conversation._id, {
      ...(loaded.viewerIsClient
        ? { clientLastReadAt: Date.now() }
        : { workerLastReadAt: Date.now() }),
    });
    return null;
  },
});
