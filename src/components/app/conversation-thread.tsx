"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { useMutation, useQuery } from "convex/react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { cn } from "@/lib/cn";
import { errorMessage } from "@/lib/convex-error";
import { formatTime } from "@/lib/format";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";

export function ConversationThread({
  conversationId,
  viewerId,
  onBack,
}: {
  conversationId: Id<"conversations">;
  viewerId: Id<"users">;
  onBack?: () => void;
}) {
  const thread = useQuery(api.messages.getConversation, { conversationId });
  const sendMessage = useMutation(api.messages.sendMessage);
  const markRead = useMutation(api.messages.markRead);

  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const lastMarkedRef = useRef<string | null>(null);

  const messages = thread?.messages;
  const lastMessageId = messages?.[messages.length - 1]?._id;
  const hasUnreadFromOther =
    messages?.some(
      (message) => message.senderId !== viewerId,
    ) ?? false;

  /* Opening a thread marks it read; do it once per new last message so a
     message arriving while the thread is open is cleared too. */
  useEffect(() => {
    if (!lastMessageId || !hasUnreadFromOther) return;
    if (lastMarkedRef.current === lastMessageId) return;
    lastMarkedRef.current = lastMessageId;
    markRead({ conversationId }).catch(() => {
      /* The next open will retry; not worth interrupting the user for. */
    });
  }, [conversationId, lastMessageId, hasUnreadFromOther, markRead]);

  /* Keep the newest message in view. */
  useEffect(() => {
    const node = scrollRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages?.length, conversationId]);

  async function onSend(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = draft.trim();
    if (body === "" || pending) return;
    setPending(true);
    setError(null);
    try {
      await sendMessage({ conversationId, body });
      setDraft("");
    } catch (caught) {
      setError(errorMessage(caught, "That message didn’t send. Please try again."));
    } finally {
      setPending(false);
    }
  }

  if (thread === undefined) {
    return (
      <div className="space-y-3 p-5" aria-hidden="true">
        <div className="h-5 w-40 animate-pulse rounded bg-surface-soft" />
        <div className="h-16 w-2/3 animate-pulse rounded-card bg-surface-soft" />
        <div className="ml-auto h-12 w-1/2 animate-pulse rounded-card bg-surface-soft" />
        <div className="h-16 w-3/5 animate-pulse rounded-card bg-surface-soft" />
      </div>
    );
  }

  if (thread === null) {
    return (
      <div className="p-6 text-[13.5px] text-muted">
        This conversation is not available to your account.
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center gap-3 border-b border-line px-5 py-3.5">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="rounded-full p-1 text-muted transition-colors hover:text-ink lg:hidden"
            aria-label="Back to conversations"
          >
            ←
          </button>
        ) : null}
        <div className="min-w-0">
          <p className="truncate text-[14.5px] font-semibold text-ink">
            {thread.otherParty.name}
          </p>
          <p className="truncate text-[12.5px] text-muted">
            {thread.viewerIsClient ? "Worker" : "Client"} ·{" "}
            {thread.gig !== null ? (
              <Link
                href={`/app/gigs/${thread.gig._id}`}
                className="font-medium text-ink hover:text-primary"
              >
                {thread.gig.title}
              </Link>
            ) : (
              "Gig"
            )}
          </p>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="min-h-0 flex-1 space-y-3 overflow-y-auto px-5 py-4"
        aria-live="polite"
      >
        {thread.messages.length === 0 ? (
          <p className="rounded-field bg-surface-soft px-4 py-3 text-[13px] leading-relaxed text-muted">
            No messages yet. Agree the details of the work here so both sides
            have the same record — Talivo doesn’t process payments, so settle
            the amount directly and record it on the job.
          </p>
        ) : (
          thread.messages.map((message) => {
            const own = message.senderId === viewerId;
            return (
              <div
                key={message._id}
                className={cn("flex", own ? "justify-end" : "justify-start")}
              >
                <div
                  className={cn(
                    "max-w-[80%] rounded-card px-3.5 py-2.5",
                    own
                      ? "rounded-br-sm bg-primary text-white"
                      : "rounded-bl-sm bg-surface-soft text-ink",
                  )}
                >
                  <p className="text-[13.5px] leading-relaxed whitespace-pre-line">
                    {message.body}
                  </p>
                  <p
                    className={cn(
                      "mt-1 text-[11px]",
                      own ? "text-white/70" : "text-muted",
                    )}
                  >
                    {formatTime(message.createdAt)}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>

      <form
        onSubmit={(event) => void onSend(event)}
        className="border-t border-line px-4 py-3"
      >
        {error ? (
          <p role="alert" className="mb-2 text-[12.5px] text-danger">
            {error}
          </p>
        ) : null}
        <div className="flex items-end gap-2">
          <label htmlFor="message-draft" className="sr-only">
            Message
          </label>
          <Input
            id="message-draft"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Write a message…"
            maxLength={2000}
            autoComplete="off"
          />
          <Button type="submit" loading={pending} disabled={draft.trim() === ""}>
            Send
          </Button>
        </div>
      </form>
    </div>
  );
}
