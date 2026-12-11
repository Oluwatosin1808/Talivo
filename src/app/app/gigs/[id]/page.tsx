"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";

import { ConvexError } from "convex/values";
import { useMutation, useQuery } from "convex/react";

import { ApplyForm } from "@/components/app/apply-form";
import { ConversationLink } from "@/components/app/conversation-link";
import { EmptyPanel } from "@/components/app/empty-panel";
import { GigStatusBadge, ApplicationStatusBadge } from "@/components/app/status-badge";
import {
  CalendarIcon,
  ClockIcon,
  CompassIcon,
  LayersIcon,
  PinIcon,
  UsersIcon,
  WalletIcon,
} from "@/components/icons";
import { Button, buttonClass } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/cn";
import {
  formatBudget,
  formatDate,
  formatDuration,
  formatNaira,
} from "@/lib/format";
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
      <div className="h-8 w-40 animate-pulse rounded bg-surface-soft" />
      <div className="h-28 animate-pulse rounded-card bg-surface-soft" />
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="h-80 animate-pulse rounded-card bg-surface-soft" />
        <div className="h-64 animate-pulse rounded-card bg-surface-soft" />
      </div>
    </div>
  );
}

export default function GigDetailPage() {
  const params = useParams<{ id: string }>();
  const gigId = params.id as Id<"gigs">;

  const me = useQuery(api.users.currentUser);
  const gig = useQuery(api.gigs.getGig, { gigId });
  const counts = useQuery(
    api.applications.countsForGig,
    gig?.isOwner ? { gigId } : "skip",
  );
  const setGigStatus = useMutation(api.gigs.setGigStatus);
  const withdraw = useMutation(api.applications.withdrawApplication);

  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(action: () => Promise<unknown>) {
    setPending(true);
    setError(null);
    try {
      await action();
    } catch (caught) {
      setError(messageFrom(caught));
    } finally {
      setPending(false);
    }
  }

  if (gig === undefined || me === undefined) return <Skeleton />;

  if (gig === null) {
    return (
      <div className="space-y-8">
        <EmptyPanel
          icon={CompassIcon}
          title="This gig is not available"
          body="It may have been closed, filled, or removed. Open gigs are listed in the feed."
          action={
            <Link
              href="/app/gigs"
              className={buttonClass({ variant: "outline", size: "sm" })}
            >
              Back to find gigs
            </Link>
          }
        />
      </div>
    );
  }

  if (me === null) return null;

  const isWorker = me.role === "worker" || me.role === "both";
  const activeApplication =
    gig.viewerApplication !== null &&
    gig.viewerApplication.status !== "withdrawn"
      ? gig.viewerApplication
      : null;

  return (
    <div className="space-y-6">
      <Link
        href="/app/gigs"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-muted transition-colors hover:text-ink"
      >
        ← Find gigs
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-surface-soft px-2.5 py-0.5 text-[11.5px] font-medium text-muted">
              {gig.category}
            </span>
            <GigStatusBadge status={gig.status} />
          </div>
          <h1 className="mt-3 font-display text-[30px] leading-[1.1] tracking-[-0.025em] text-ink md:text-[38px]">
            {gig.title}
          </h1>
          <p className="mt-2 text-[14px] text-muted">
            Posted by {gig.client.companyName ?? gig.client.name} ·{" "}
            {formatDate(gig.createdAt)}
          </p>
        </div>
        <div className="rounded-card border border-line bg-card px-5 py-4 shadow-card">
          <p className="text-[11.5px] tracking-[0.12em] text-muted uppercase">
            {gig.budgetType === "daily" ? "Daily rate" : "Budget"}
          </p>
          <p className="tnum mt-1 text-[22px] leading-none font-semibold text-ink">
            {formatBudget(gig.budgetMinKobo, gig.budgetMaxKobo, gig.budgetType)}
          </p>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <Card>
            <CardHeader title="About this gig" />
            <CardBody className="space-y-5">
              <p className="text-[14.5px] leading-relaxed whitespace-pre-line text-ink/90">
                {gig.description}
              </p>

              {gig.skills.length > 0 ? (
                <div>
                  <h3 className="text-[12px] font-medium tracking-[0.12em] text-muted uppercase">
                    Skills
                  </h3>
                  <ul className="mt-2 flex flex-wrap gap-1.5">
                    {gig.skills.map((skill) => (
                      <li
                        key={skill}
                        className="rounded-full border border-line px-2.5 py-0.5 text-[12px] text-ink/80"
                      >
                        {skill}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <dl className="grid gap-4 border-t border-line pt-4 sm:grid-cols-2">
                <div className="flex items-start gap-2.5">
                  <PinIcon className="mt-0.5 size-4 shrink-0 text-muted" />
                  <div>
                    <dt className="text-[12px] text-muted">Setting</dt>
                    <dd className="text-[13.5px] font-medium text-ink">
                      {gig.remote ? "Remote" : gig.location ?? "Not stated"}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <CalendarIcon className="mt-0.5 size-4 shrink-0 text-muted" />
                  <div>
                    <dt className="text-[12px] text-muted">
                      Applications close
                    </dt>
                    <dd className="text-[13.5px] font-medium text-ink">
                      {gig.deadline !== undefined
                        ? formatDate(gig.deadline)
                        : "Open until filled"}
                    </dd>
                  </div>
                </div>
                {formatDuration(gig.durationDays) !== null ? (
                  <div className="flex items-start gap-2.5">
                    <ClockIcon className="mt-0.5 size-4 shrink-0 text-muted" />
                    <div>
                      <dt className="text-[12px] text-muted">Duration</dt>
                      <dd className="text-[13.5px] font-medium text-ink">
                        {formatDuration(gig.durationDays)}
                      </dd>
                    </div>
                  </div>
                ) : null}
                <div className="flex items-start gap-2.5">
                  <WalletIcon className="mt-0.5 size-4 shrink-0 text-muted" />
                  <div>
                    <dt className="text-[12px] text-muted">Budget</dt>
                    <dd className="text-[13.5px] font-medium text-ink">
                      {formatBudget(
                        gig.budgetMinKobo,
                        gig.budgetMaxKobo,
                        gig.budgetType,
                      )}
                    </dd>
                  </div>
                </div>
              </dl>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="The client" />
            <CardBody className="space-y-2">
              <p className="text-[14.5px] font-medium text-ink">
                {gig.client.name}
              </p>
              {gig.client.companyName ? (
                <p className="text-[13px] text-muted">{gig.client.companyName}</p>
              ) : null}
              <p className="text-[13px] text-muted">
                {gig.client.location ?? "Location not stated"}
              </p>
              <p className="text-[12.5px] leading-relaxed text-muted">
                When an application is accepted, a conversation about this gig
                opens for both sides, so the agreed details stay in one place.
              </p>
            </CardBody>
          </Card>
        </div>

        <aside className="space-y-4">
          {error ? (
            <p
              role="alert"
              className="rounded-field border border-danger/30 bg-danger/5 px-4 py-3 text-[13px] text-danger"
            >
              {error}
            </p>
          ) : null}

          {gig.isOwner ? (
            <Card>
              <CardHeader
                title="Manage this gig"
                description="You are viewing your own gig."
              />
              <CardBody className="space-y-4">
                <div className="grid grid-cols-3 gap-2 text-center">
                  {[
                    { label: "New", value: counts?.submitted },
                    { label: "Shortlist", value: counts?.shortlisted },
                    { label: "Accepted", value: counts?.accepted },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-field bg-surface-soft px-2 py-2.5"
                    >
                      <p className="tnum text-[18px] leading-none font-semibold text-ink">
                        {stat.value ?? "—"}
                      </p>
                      <p className="mt-1 text-[11px] text-muted">{stat.label}</p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col gap-2">
                  {gig.status === "open" || gig.status === "closed" ? (
                    <Button
                      variant="outline"
                      loading={pending}
                      onClick={() =>
                        void run(() =>
                          setGigStatus({
                            gigId,
                            status: gig.status === "open" ? "closed" : "open",
                          }),
                        )
                      }
                    >
                      {gig.status === "open" ? "Close gig" : "Reopen gig"}
                    </Button>
                  ) : null}
                  {gig.status === "draft" || gig.status === "open" ? (
                    <Link
                      href={`/app/client/gigs/${gigId}/edit`}
                      className={cn(
                        buttonClass({ variant: "outline" }),
                        "w-full",
                      )}
                    >
                      Edit gig
                    </Link>
                  ) : null}
                  <Link
                    href="/app/client/applicants"
                    className={cn(buttonClass({ variant: "secondary" }), "w-full")}
                  >
                    <UsersIcon className="size-4" />
                    Review applicants
                  </Link>
                </div>

                {gig.status === "filled" ? (
                  <p className="rounded-field bg-violet-soft px-3 py-2 text-[12.5px] leading-relaxed text-primary">
                    This gig is filled. The accepted applicant is recorded here.
                  </p>
                ) : null}
              </CardBody>
            </Card>
          ) : activeApplication !== null ? (
            <Card>
              <CardHeader
                title="Your application"
                action={
                  <ApplicationStatusBadge status={activeApplication.status} />
                }
              />
              <CardBody className="space-y-4">
                <p className="text-[12.5px] text-muted">
                  Sent {formatDate(activeApplication.createdAt)}
                </p>
                <p className="text-[13.5px] leading-relaxed whitespace-pre-line text-ink/90">
                  {activeApplication.pitch}
                </p>
                {activeApplication.proposedRateKobo !== undefined ? (
                  <p className="text-[13px] text-muted">
                    Your rate:{" "}
                    <span className="font-medium text-ink">
                      {formatNaira(activeApplication.proposedRateKobo)}
                    </span>
                  </p>
                ) : null}
                {activeApplication.status === "accepted" ? (
                  <div className="flex flex-wrap gap-2">
                    <Link
                      href="/app/worker/jobs"
                      className={buttonClass({ variant: "secondary", size: "sm" })}
                    >
                      Open your job
                    </Link>
                    <ConversationLink
                      applicationId={activeApplication._id}
                      label="Message client"
                    />
                  </div>
                ) : null}
                {activeApplication.status === "submitted" ||
                activeApplication.status === "shortlisted" ? (
                  <Button
                    variant="outline"
                    loading={pending}
                    onClick={() => {
                      if (
                        window.confirm(
                          "Withdraw this application? The client will see it as withdrawn.",
                        )
                      ) {
                        void run(() =>
                          withdraw({ applicationId: activeApplication._id }),
                        );
                      }
                    }}
                  >
                    Withdraw application
                  </Button>
                ) : null}
              </CardBody>
            </Card>
          ) : isWorker && gig.canApply ? (
            <Card>
              <CardHeader
                title="Apply for this gig"
                description="Tell the client how you would do the work."
              />
              <CardBody>
                <ApplyForm gigId={gigId} />
              </CardBody>
            </Card>
          ) : isWorker ? (
            <Card>
              <CardHeader title="Applications are closed" />
              <CardBody>
                <p className="text-[13.5px] leading-relaxed text-muted">
                  {gig.status === "filled"
                    ? "This gig has been filled. Browse the feed for other open work."
                    : "The deadline for this gig has passed or the client has closed it. Browse the feed for other open work."}
                </p>
                <Link
                  href="/app/gigs"
                  className={cn(
                    buttonClass({ variant: "outline", size: "sm" }),
                    "mt-4",
                  )}
                >
                  Find other gigs
                </Link>
              </CardBody>
            </Card>
          ) : (
            <Card>
              <CardHeader title="This account hires" />
              <CardBody>
                <p className="text-[13.5px] leading-relaxed text-muted">
                  Your account is set up to hire, so applying is turned off.
                  You can switch to finding work in Settings and keep both
                  options open.
                </p>
                <Link
                  href="/app/settings"
                  className={cn(
                    buttonClass({ variant: "outline", size: "sm" }),
                    "mt-4",
                  )}
                >
                  Open settings
                </Link>
              </CardBody>
            </Card>
          )}

          <Card>
            <CardBody className="flex items-start gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-violet-soft text-primary">
                <LayersIcon className="size-4" />
              </span>
              <p className="text-[12.5px] leading-relaxed text-muted">
                Talivo does not hold or guarantee payment. Agree the price and
                delivery details with the client before work starts.
              </p>
            </CardBody>
          </Card>
        </aside>
      </div>
    </div>
  );
}
