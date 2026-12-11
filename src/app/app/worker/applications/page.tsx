"use client";

import Link from "next/link";
import { useState } from "react";

import { ConvexError } from "convex/values";
import { useMutation, useQuery } from "convex/react";

import { ConversationLink } from "@/components/app/conversation-link";
import { EmptyPanel } from "@/components/app/empty-panel";
import { PageHeader } from "@/components/app/page-header";
import { ApplicationStatusBadge } from "@/components/app/status-badge";
import { BriefcaseIcon, CompassIcon } from "@/components/icons";
import { Button, buttonClass } from "@/components/ui/button";
import { formatBudget, formatDate, formatNaira } from "@/lib/format";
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

export default function WorkerApplicationsPage() {
  const me = useQuery(api.users.currentUser);
  const applications = useQuery(api.applications.myApplications);
  const withdraw = useMutation(api.applications.withdrawApplication);

  const [busyId, setBusyId] = useState<Id<"applications"> | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (me === undefined || applications === undefined) {
    return (
      <div className="space-y-6" aria-hidden="true">
        <div className="h-20 animate-pulse rounded-card bg-surface-soft" />
        <div className="h-36 animate-pulse rounded-card bg-surface-soft" />
        <div className="h-36 animate-pulse rounded-card bg-surface-soft" />
      </div>
    );
  }
  if (me === null) return null;

  if (me.role !== "worker" && me.role !== "both") {
    return (
      <div className="space-y-8">
        <PageHeader title="Applications" />
        <EmptyPanel
          icon={BriefcaseIcon}
          title="Your account is set up to hire"
          body="Switch to finding work in Settings to apply for gigs and track applications here."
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

  async function onWithdraw(id: Id<"applications">) {
    if (
      !window.confirm(
        "Withdraw this application? The client will see it as withdrawn.",
      )
    ) {
      return;
    }
    setBusyId(id);
    setError(null);
    try {
      await withdraw({ applicationId: id });
    } catch (caught) {
      setError(messageFrom(caught));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Applications"
        description="Every gig you have applied to, with the client's current decision."
        actions={
          <Link href="/app/gigs" className={buttonClass({ size: "md" })}>
            <CompassIcon className="size-4" />
            Find gigs
          </Link>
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

      {applications.length === 0 ? (
        <EmptyPanel
          icon={BriefcaseIcon}
          title="No applications yet"
          body="Apply to an open gig and it will show up here with the client's decision, from submitted through to accepted."
          action={
            <Link href="/app/gigs" className={buttonClass({ size: "sm" })}>
              <CompassIcon className="size-4" />
              Browse open gigs
            </Link>
          }
        />
      ) : (
        <ul className="space-y-3">
          {applications.map(({ application, gig, clientName }) => {
            const canWithdraw =
              application.status === "submitted" ||
              application.status === "shortlisted";
            return (
              <li
                key={application._id}
                className="rounded-card border border-line bg-card p-5 shadow-card"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="text-[15.5px] leading-snug font-semibold text-ink">
                      {gig !== null ? (
                        <Link
                          href={`/app/gigs/${gig._id}`}
                          className="hover:text-primary"
                        >
                          {gig.title}
                        </Link>
                      ) : (
                        "Gig no longer available"
                      )}
                    </h2>
                    <p className="mt-1 text-[13px] text-muted">
                      {clientName}
                      {gig !== null
                        ? ` · ${formatBudget(
                            gig.budgetMinKobo,
                            gig.budgetMaxKobo,
                            gig.budgetType,
                          )}`
                        : ""}
                    </p>
                  </div>
                  <ApplicationStatusBadge status={application.status} />
                </div>

                <p className="mt-3 line-clamp-2 text-[13.5px] leading-relaxed text-muted">
                  {application.pitch}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
                  <p className="text-[12.5px] text-muted">
                    Applied {formatDate(application.createdAt)}
                    {application.proposedRateKobo !== undefined
                      ? ` · Your rate ${formatNaira(application.proposedRateKobo)}`
                      : ""}
                  </p>
                  {canWithdraw ? (
                    <Button
                      variant="outline"
                      size="sm"
                      loading={busyId === application._id}
                      onClick={() => void onWithdraw(application._id)}
                    >
                      Withdraw
                    </Button>
                  ) : null}
                  {application.status === "accepted" ? (
                    <>
                      <ConversationLink
                        applicationId={application._id}
                        label="Message client"
                      />
                      <Link
                        href="/app/worker/jobs"
                        className={buttonClass({ variant: "ghost", size: "sm" })}
                      >
                        View job
                      </Link>
                    </>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
