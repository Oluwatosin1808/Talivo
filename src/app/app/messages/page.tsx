"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

import { useQuery } from "convex/react";

import { ConversationThread } from "@/components/app/conversation-thread";
import { EmptyPanel } from "@/components/app/empty-panel";
import { PageHeader } from "@/components/app/page-header";
import { ChatIcon } from "@/components/icons";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { formatTime } from "@/lib/format";
import { api } from "../../../../convex/_generated/api";
import type { Id } from "../../../../convex/_generated/dataModel";

function Skeleton() {
  return (
    <div className="space-y-6" aria-hidden="true">
      <div className="h-20 animate-pulse rounded-card bg-surface-soft" />
      <div className="grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
        <div className="h-64 animate-pulse rounded-card bg-surface-soft" />
        <div className="h-64 animate-pulse rounded-card bg-surface-soft" />
      </div>
    </div>
  );
}

function MessagesInner() {
  const me = useQuery(api.users.currentUser);
  const conversations = useQuery(api.messages.myConversations);
  const params = useSearchParams();
  const requestedId = params.get("conversation") as Id<"conversations"> | null;

  const [selectedId, setSelectedId] = useState<Id<"conversations"> | null>(
    null,
  );

  if (me === undefined || conversations === undefined) return <Skeleton />;
  if (me === null) return null;

  const isClientSide = me.role === "client" || me.role === "both";

  if (conversations.length === 0) {
    return (
      <div className="space-y-8">
        <PageHeader
          title="Messages"
          description="Conversations about gigs you are part of. A thread opens when a client accepts an application."
        />
        <EmptyPanel
          icon={ChatIcon}
          title="No conversations yet"
          body="When you and a client or worker agree on a gig, your conversation about the work will appear here."
          action={
            <div className="flex flex-wrap gap-2">
              <Link href="/app/gigs" className={buttonClass({ size: "sm" })}>
                Find gigs
              </Link>
              {isClientSide ? (
                <Link
                  href="/app/client/gigs"
                  className={buttonClass({ variant: "outline", size: "sm" })}
                >
                  My gigs
                </Link>
              ) : null}
            </div>
          }
        />
      </div>
    );
  }

  /* A deep link (?conversation=…) preselects until the user picks another. */
  const requested =
    requestedId !== null &&
    conversations.some((item) => item.conversation._id === requestedId)
      ? requestedId
      : null;
  const effectiveId =
    selectedId ??
    requested ??
    (conversations.length === 1 ? conversations[0].conversation._id : null);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Messages"
        description="Conversations about gigs you are part of."
      />

      <div className="overflow-hidden rounded-card border border-line bg-card shadow-card lg:grid lg:grid-cols-[320px_minmax(0,1fr)]">
        <div
          className={cn(
            "divide-y divide-line",
            effectiveId !== null && "hidden lg:block",
          )}
        >
          <ul>
            {conversations.map((item) => {
              const active = item.conversation._id === effectiveId;
              return (
                <li key={item.conversation._id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(item.conversation._id)}
                    aria-current={active ? "true" : undefined}
                    className={cn(
                      "flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors",
                      active
                        ? "bg-violet-soft"
                        : "hover:bg-surface-soft",
                    )}
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-[12px] font-semibold text-primary">
                      {item.otherParty.name
                        .split(/\s+/)
                        .slice(0, 2)
                        .map((part) => part[0])
                        .join("")
                        .toUpperCase()}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="truncate text-[13.5px] font-semibold text-ink">
                          {item.otherParty.name}
                        </span>
                        {item.lastMessage !== null ? (
                          <span className="shrink-0 text-[11px] text-muted">
                            {formatTime(item.lastMessage.createdAt)}
                          </span>
                        ) : null}
                      </span>
                      <span className="block truncate text-[12.5px] text-muted">
                        {item.gigTitle}
                      </span>
                      <span className="mt-0.5 flex items-center gap-2">
                        <span className="min-w-0 flex-1 truncate text-[12.5px] text-muted">
                          {item.lastMessage !== null
                            ? item.lastMessage.body
                            : "No messages yet"}
                        </span>
                        {item.unreadCount > 0 ? (
                          <span className="grid size-5 shrink-0 place-items-center rounded-full bg-primary text-[11px] font-semibold text-white">
                            {item.unreadCount > 9 ? "9+" : item.unreadCount}
                          </span>
                        ) : null}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div
          className={cn(
            "flex min-h-[480px] flex-col border-line lg:border-l lg:min-h-[560px]",
            effectiveId === null && "hidden lg:flex",
          )}
        >
          {effectiveId !== null ? (
            <ConversationThread
              key={effectiveId}
              conversationId={effectiveId}
              viewerId={me._id}
              onBack={() => setSelectedId(null)}
            />
          ) : (
            <div className="grid flex-1 place-items-center p-8 text-center">
              <div>
                <span className="mx-auto grid size-11 place-items-center rounded-full bg-violet-soft text-primary">
                  <ChatIcon className="size-5" />
                </span>
                <p className="mt-3 text-[14px] font-medium text-ink">
                  Select a conversation
                </p>
                <p className="mt-1 text-[13px] text-muted">
                  Messages about a gig appear here once an application is
                  accepted.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function MessagesPage() {
  return (
    <Suspense fallback={<Skeleton />}>
      <MessagesInner />
    </Suspense>
  );
}
