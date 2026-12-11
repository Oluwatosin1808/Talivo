"use client";

import Link from "next/link";
import { useState } from "react";

import { ConvexError } from "convex/values";
import { useMutation, useQuery } from "convex/react";

import { EmptyPanel } from "@/components/app/empty-panel";
import { GigCard } from "@/components/app/gig-card";
import { PageHeader } from "@/components/app/page-header";
import { LayersIcon, PlusIcon } from "@/components/icons";
import { buttonClass } from "@/components/ui/button";
import { api } from "../../../../../convex/_generated/api";
import type { Id } from "../../../../../convex/_generated/dataModel";

function messageFrom(cause: unknown) {
  if (cause instanceof ConvexError) {
    const data = cause.data as { message?: unknown } | string | undefined;
    if (typeof data === "string") return data;
    if (data && typeof data.message === "string") return data.message;
  }
  return "That action didn't go through. Please try again.";
}

function Skeleton() {
  return (
    <div className="space-y-6" aria-hidden="true">
      <div className="h-20 animate-pulse rounded-card bg-surface-soft" />
      <div className="h-48 animate-pulse rounded-card bg-surface-soft" />
      <div className="h-48 animate-pulse rounded-card bg-surface-soft" />
    </div>
  );
}

export default function ClientGigsPage() {
  const me = useQuery(api.users.currentUser);
  const gigs = useQuery(api.gigs.myGigs);
  const setGigStatus = useMutation(api.gigs.setGigStatus);
  const deleteGig = useMutation(api.gigs.deleteGig);

  const [busyId, setBusyId] = useState<Id<"gigs"> | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run(gigId: Id<"gigs">, action: () => Promise<unknown>) {
    setBusyId(gigId);
    setError(null);
    try {
      await action();
    } catch (caught) {
      setError(messageFrom(caught));
    } finally {
      setBusyId(null);
    }
  }

  if (me === undefined || gigs === undefined) return <Skeleton />;
  if (me === null) return null;

  const canHire = me.role === "client" || me.role === "both";

  if (!canHire) {
    return (
      <div className="space-y-8">
        <PageHeader title="My gigs" />
        <EmptyPanel
          icon={LayersIcon}
          title="Your account is set up to find work"
          body="Switch to hiring in Settings to post gigs and review applicants. You can keep finding work from the same account."
          action={
            <Link
              href="/app/settings"
              className={buttonClass({ variant: "outline", size: "sm" })}
            >
              Open settings
            </Link>
          }
        />
      </div>
    );
  }

  const openCount = gigs.filter((gig) => gig.status === "open").length;
  const filledCount = gigs.filter((gig) => gig.status === "filled").length;

  return (
    <div className="space-y-8">
      <PageHeader
        title="My gigs"
        description="Every gig you have posted, from draft to filled. Applicants are reviewed from the Applicants page."
        actions={
          <Link href="/app/client/gigs/new" className={buttonClass({ size: "md" })}>
            <PlusIcon className="size-4" />
            Post a gig
          </Link>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Open", value: openCount },
          { label: "Filled", value: filledCount },
          { label: "Total", value: gigs.length },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-card border border-line bg-card px-5 py-4 shadow-card"
          >
            <p className="text-[12px] font-medium tracking-[0.12em] text-muted uppercase">
              {stat.label}
            </p>
            <p className="tnum mt-1 font-display text-[26px] leading-none text-ink">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {error ? (
        <p
          role="alert"
          className="rounded-field border border-danger/30 bg-danger/5 px-4 py-3 text-[13.5px] text-danger"
        >
          {error}
        </p>
      ) : null}

      {gigs.length === 0 ? (
        <EmptyPanel
          icon={LayersIcon}
          title="No gigs posted yet"
          body="A clear title, a real budget and a deadline are enough to start. Post your first gig and it will appear in the feed for people looking for work."
          action={
            <Link
              href="/app/client/gigs/new"
              className={buttonClass({ size: "sm" })}
            >
              <PlusIcon className="size-4" />
              Post a gig
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {gigs.map((gig) => {
            const busy = busyId === gig._id;
            return (
              <GigCard
                key={gig._id}
                gig={gig}
                clientName={me.name}
                showStatus
                actions={
                  <>
                    <Link
                      href={`/app/gigs/${gig._id}`}
                      className={buttonClass({ variant: "ghost", size: "sm" })}
                    >
                      View
                    </Link>
                    {gig.status === "draft" ? (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          void run(gig._id, () =>
                            setGigStatus({ gigId: gig._id, status: "open" }),
                          )
                        }
                        className={buttonClass({ variant: "primary", size: "sm" })}
                      >
                        Publish
                      </button>
                    ) : null}
                    {gig.status === "open" ? (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          void run(gig._id, () =>
                            setGigStatus({ gigId: gig._id, status: "closed" }),
                          )
                        }
                        className={buttonClass({ variant: "outline", size: "sm" })}
                      >
                        Close
                      </button>
                    ) : null}
                    {gig.status === "closed" ? (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          void run(gig._id, () =>
                            setGigStatus({ gigId: gig._id, status: "open" }),
                          )
                        }
                        className={buttonClass({ variant: "outline", size: "sm" })}
                      >
                        Reopen
                      </button>
                    ) : null}
                    {gig.status === "draft" || gig.status === "open" ? (
                      <Link
                        href={`/app/client/gigs/${gig._id}/edit`}
                        className={buttonClass({ variant: "ghost", size: "sm" })}
                      >
                        Edit
                      </Link>
                    ) : null}
                    {gig.status === "open" || gig.applicationCount > 0 ? (
                      <Link
                        href="/app/client/applicants"
                        className={buttonClass({ variant: "ghost", size: "sm" })}
                      >
                        Applicants
                      </Link>
                    ) : null}
                    {gig.status === "draft" && gig.applicationCount === 0 ? (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          if (
                            window.confirm(
                              "Delete this draft? This cannot be undone.",
                            )
                          ) {
                            void run(gig._id, () =>
                              deleteGig({ gigId: gig._id }),
                            );
                          }
                        }}
                        className={buttonClass({ variant: "ghost", size: "sm" })}
                      >
                        Delete
                      </button>
                    ) : null}
                  </>
                }
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
