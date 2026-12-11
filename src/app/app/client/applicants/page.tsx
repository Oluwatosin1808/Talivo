"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { ConvexError } from "convex/values";
import { useMutation, useQuery } from "convex/react";

import { ConversationLink } from "@/components/app/conversation-link";
import { EmptyPanel } from "@/components/app/empty-panel";
import { PageHeader } from "@/components/app/page-header";
import { ApplicationStatusBadge } from "@/components/app/status-badge";
import { LayersIcon, UsersIcon } from "@/components/icons";
import { Button, buttonClass } from "@/components/ui/button";
import { Select } from "@/components/ui/field";
import { cn } from "@/lib/cn";
import { formatBudget, formatDate, formatNaira } from "@/lib/format";
import { api } from "../../../../../convex/_generated/api";
import type { Id } from "../../../../../convex/_generated/dataModel";

type Filter = "all" | "submitted" | "shortlisted" | "accepted" | "declined";

function messageFrom(cause: unknown) {
  if (cause instanceof ConvexError) {
    const data = cause.data as { message?: unknown } | string | undefined;
    if (typeof data === "string") return data;
    if (data && typeof data.message === "string") return data.message;
  }
  return "That action didn't go through. Please try again.";
}

export default function ClientApplicantsPage() {
  const me = useQuery(api.users.currentUser);
  const applicants = useQuery(api.applications.clientApplicants);
  const setStatus = useMutation(api.applications.setApplicationStatus);

  const [filter, setFilter] = useState<Filter>("all");
  const [gigFilter, setGigFilter] = useState("");
  const [busyId, setBusyId] = useState<Id<"applications"> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const gigs = useMemo(() => {
    if (applicants === undefined) return [];
    const map = new Map<string, string>();
    for (const item of applicants) {
      if (item.gig !== null) map.set(item.gig._id, item.gig.title);
    }
    return [...map.entries()];
  }, [applicants]);

  const visible = useMemo(() => {
    if (applicants === undefined) return [];
    return applicants.filter((item) => {
      if (gigFilter !== "" && item.application.gigId !== gigFilter) return false;
      if (filter === "all") return true;
      return item.application.status === filter;
    });
  }, [applicants, filter, gigFilter]);

  if (me === undefined || applicants === undefined) {
    return (
      <div className="space-y-6" aria-hidden="true">
        <div className="h-20 animate-pulse rounded-card bg-surface-soft" />
        <div className="h-40 animate-pulse rounded-card bg-surface-soft" />
        <div className="h-40 animate-pulse rounded-card bg-surface-soft" />
      </div>
    );
  }
  if (me === null) return null;

  if (me.role !== "client" && me.role !== "both") {
    return (
      <div className="space-y-8">
        <PageHeader title="Applicants" />
        <EmptyPanel
          icon={UsersIcon}
          title="Your account is set up to find work"
          body="Switch to hiring in Settings to post gigs and review the people who apply."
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

  async function decide(
    id: Id<"applications">,
    status: "shortlisted" | "declined" | "accepted",
  ) {
    if (
      status === "accepted" &&
      !window.confirm(
        "Accept this application? The gig will be marked filled and every other applicant will be declined.",
      )
    ) {
      return;
    }
    setBusyId(id);
    setError(null);
    try {
      await setStatus({ applicationId: id, status });
    } catch (caught) {
      setError(messageFrom(caught));
    } finally {
      setBusyId(null);
    }
  }

  const tabs: { value: Filter; label: string }[] = [
    { value: "all", label: "All" },
    { value: "submitted", label: "New" },
    { value: "shortlisted", label: "Shortlisted" },
    { value: "accepted", label: "Accepted" },
    { value: "declined", label: "Declined" },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        title="Applicants"
        description="People who applied to your gigs. Shortlist, accept or decline from here."
        actions={
          <Link
            href="/app/client/gigs/new"
            className={buttonClass({ size: "md" })}
          >
            Post a gig
          </Link>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const active = filter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(tab.value)}
                className={cn(
                  "h-9 rounded-full border px-3.5 text-[12.5px] font-medium transition-colors",
                  active
                    ? "border-primary bg-violet-soft text-primary"
                    : "border-line bg-card text-muted hover:border-primary/50 hover:text-ink",
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {gigs.length > 0 ? (
          <div className="sm:w-64">
            <label htmlFor="applicant-gig-filter" className="sr-only">
              Filter by gig
            </label>
            <Select
              id="applicant-gig-filter"
              value={gigFilter}
              onChange={(event) => setGigFilter(event.target.value)}
            >
              <option value="">All gigs</option>
              {gigs.map(([id, title]) => (
                <option key={id} value={id}>
                  {title}
                </option>
              ))}
            </Select>
          </div>
        ) : null}
      </div>

      {error ? (
        <p
          role="alert"
          className="rounded-field border border-danger/30 bg-danger/5 px-4 py-3 text-[13.5px] text-danger"
        >
          {error}
        </p>
      ) : null}

      {applicants.length === 0 ? (
        <EmptyPanel
          icon={UsersIcon}
          title="No applicants yet"
          body="When someone applies to one of your gigs, their pitch, skills and rate appear here for you to decide on."
          action={
            <Link
              href="/app/client/gigs"
              className={buttonClass({ variant: "outline", size: "sm" })}
            >
              <LayersIcon className="size-4" />
              My gigs
            </Link>
          }
        />
      ) : visible.length === 0 ? (
        <EmptyPanel
          icon={UsersIcon}
          title="No applicants in this view"
          body="Try another status or gig. Nothing is hidden — this is everything that has come in so far."
          action={
            <button
              type="button"
              onClick={() => {
                setFilter("all");
                setGigFilter("");
              }}
              className={buttonClass({ variant: "outline", size: "sm" })}
            >
              Clear filters
            </button>
          }
        />
      ) : (
        <ul className="space-y-3">
          {visible.map(({ application, gig, worker }) => {
            const undecided =
              application.status === "submitted" ||
              application.status === "shortlisted";
            const gigOpen = gig?.status === "open";
            return (
              <li
                key={application._id}
                className="rounded-card border border-line bg-card p-5 shadow-card"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="text-[15.5px] leading-snug font-semibold text-ink">
                      {worker.name}
                    </h2>
                    <p className="mt-0.5 text-[13px] text-muted">
                      {worker.headline ??
                        [worker.location, worker.availability]
                          .filter(Boolean)
                          .join(" · ") ??
                        "Talivo member"}
                    </p>
                    <p className="mt-1 text-[12.5px] text-muted">
                      Applied {formatDate(application.createdAt)}
                      {worker.yearsExperience !== null
                        ? ` · ${worker.yearsExperience} yrs experience`
                        : ""}
                      {worker.completedJobs > 0
                        ? ` · ${worker.completedJobs} completed jobs`
                        : ""}
                    </p>
                  </div>
                  <ApplicationStatusBadge status={application.status} />
                </div>

                <p className="mt-3 text-[13.5px] leading-relaxed whitespace-pre-line text-ink/90">
                  {application.pitch}
                </p>

                {worker.skills.length > 0 ? (
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {worker.skills.slice(0, 6).map((skill) => (
                      <li
                        key={skill}
                        className="rounded-full border border-line px-2 py-0.5 text-[11.5px] text-ink/80"
                      >
                        {skill}
                      </li>
                    ))}
                  </ul>
                ) : null}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
                  <p className="text-[12.5px] text-muted">
                    {gig !== null ? (
                      <Link
                        href={`/app/gigs/${gig._id}`}
                        className="font-medium text-ink hover:text-primary"
                      >
                        {gig.title}
                      </Link>
                    ) : (
                      "Gig removed"
                    )}
                    {gig !== null
                      ? ` · ${formatBudget(
                          gig.budgetMinKobo,
                          gig.budgetMaxKobo,
                          gig.budgetType,
                        )}`
                      : ""}
                    {application.proposedRateKobo !== undefined
                      ? ` · Asked ${formatNaira(application.proposedRateKobo)}`
                      : ""}
                  </p>

                  {undecided ? (
                    <div className="flex flex-wrap gap-2">
                      {application.status === "submitted" ? (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={busyId === application._id}
                          onClick={() =>
                            void decide(application._id, "shortlisted")
                          }
                        >
                          Shortlist
                        </Button>
                      ) : null}
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={busyId === application._id}
                        onClick={() => void decide(application._id, "declined")}
                      >
                        Decline
                      </Button>
                      <Button
                        size="sm"
                        disabled={busyId === application._id || !gigOpen}
                        title={
                          gigOpen
                            ? undefined
                            : "Reopen the gig before accepting an application."
                        }
                        onClick={() => void decide(application._id, "accepted")}
                      >
                        Accept
                      </Button>
                    </div>
                  ) : application.status === "accepted" ? (
                    <div className="flex flex-wrap gap-2">
                      <ConversationLink
                        applicationId={application._id}
                        label="Message worker"
                      />
                      <Link
                        href="/app/client/jobs"
                        className={buttonClass({ variant: "ghost", size: "sm" })}
                      >
                        View job
                      </Link>
                    </div>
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
