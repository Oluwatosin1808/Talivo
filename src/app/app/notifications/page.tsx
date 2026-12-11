"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { useMutation, useQuery } from "convex/react";

import { EmptyPanel } from "@/components/app/empty-panel";
import { PageHeader } from "@/components/app/page-header";
import { BellIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { errorMessage } from "@/lib/convex-error";
import { formatDate } from "@/lib/format";
import { api } from "../../../../convex/_generated/api";
import type { Doc } from "../../../../convex/_generated/dataModel";

export default function NotificationsPage() {
  const router = useRouter();
  const notifications = useQuery(api.notifications.mine, { limit: 50 });
  const markRead = useMutation(api.notifications.markRead);
  const markAllRead = useMutation(api.notifications.markAllRead);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (notifications === undefined) {
    return (
      <div className="space-y-6" aria-hidden="true">
        <div className="h-20 animate-pulse rounded-card bg-surface-soft" />
        <div className="h-24 animate-pulse rounded-card bg-surface-soft" />
        <div className="h-24 animate-pulse rounded-card bg-surface-soft" />
      </div>
    );
  }

  const unread = notifications.filter((n) => n.readAt === undefined).length;

  async function open(id: Doc<"notifications">["_id"], link?: string) {
    try {
      await markRead({ notificationId: id });
    } catch {
      /* Still navigate; the next visit will retry marking it read. */
    }
    if (link) router.push(link);
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Notifications"
        description={
          unread > 0
            ? `You have ${unread} unread notification${unread === 1 ? "" : "s"}.`
            : "Everything that happened on your gigs, applications, jobs and messages."
        }
        actions={
          unread > 0 ? (
            <Button
              variant="outline"
              size="sm"
              loading={busy}
              onClick={async () => {
                setBusy(true);
                setError(null);
                try {
                  await markAllRead({});
                } catch (caught) {
                  setError(errorMessage(caught, "Couldn’t mark all as read."));
                  setBusy(false);
                }
                setBusy(false);
              }}
            >
              Mark all read
            </Button>
          ) : null
        }
      />

      {error ? (
        <p
          role="alert"
          className="rounded-field border border-danger/30 bg-danger/5 px-4 py-3 text-[13.5px] text-danger"
        >
          {error}
        </p>
      ) : null}

      {notifications.length === 0 ? (
        <EmptyPanel
          icon={BellIcon}
          title="No notifications yet"
          body="When someone applies to your gig, messages you, or a job changes state, it will show up here."
        />
      ) : (
        <ul className="space-y-2">
          {notifications.map((notification) => {
            const isUnread = notification.readAt === undefined;
            const row = (
              <>
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-1.5 size-2 shrink-0 rounded-full",
                    isUnread ? "bg-primary" : "bg-line",
                  )}
                />
                <span className="min-w-0 flex-1">
                  <span
                    className={cn(
                      "block text-[14px] text-ink",
                      isUnread && "font-semibold",
                    )}
                  >
                    {notification.title}
                  </span>
                  <span className="mt-0.5 block text-[13px] leading-relaxed text-muted">
                    {notification.body}
                  </span>
                  <span className="mt-1 block text-[11.5px] text-subtle">
                    {formatDate(notification.createdAt)}
                  </span>
                </span>
              </>
            );
            const className =
              "flex items-start gap-3 rounded-card border border-line bg-card px-4 py-3.5 text-left shadow-card transition-colors hover:border-primary/35 w-full";
            return (
              <li key={notification._id}>
                {notification.link ? (
                  <button
                    type="button"
                    className={className}
                    onClick={() => void open(notification._id, notification.link)}
                  >
                    {row}
                  </button>
                ) : (
                  <button
                    type="button"
                    className={className}
                    onClick={() => void open(notification._id)}
                  >
                    {row}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
