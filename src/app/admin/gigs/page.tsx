"use client";

import Link from "next/link";
import { useState } from "react";

import { useMutation, useQuery } from "convex/react";

import { GigStatusBadge } from "@/components/app/status-badge";
import { PageHeader } from "@/components/app/page-header";
import { buttonClass } from "@/components/ui/button";
import { errorMessage } from "@/lib/convex-error";
import { formatBudget, formatDate } from "@/lib/format";
import { api } from "../../../../convex/_generated/api";
import type { Id } from "../../../../convex/_generated/dataModel";

export default function AdminGigsPage() {
  const gigs = useQuery(api.admin.listGigs);
  const closeGig = useMutation(api.admin.closeGig);
  const [busyId, setBusyId] = useState<Id<"gigs"> | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onClose(gigId: Id<"gigs">, title: string) {
    if (!window.confirm(`Close gig “${title}”? It will stop accepting applications.`)) {
      return;
    }
    setBusyId(gigId);
    setError(null);
    try {
      await closeGig({ gigId });
    } catch (caught) {
      setError(errorMessage(caught, "That didn’t go through."));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Gigs"
        description="Every gig on Talivo, whatever its state. Closing a gig stops new applications immediately."
      />

      {error ? (
        <p
          role="alert"
          className="rounded-field border border-danger/30 bg-danger/5 px-4 py-3 text-[13.5px] text-danger"
        >
          {error}
        </p>
      ) : null}

      {gigs === undefined ? (
        <div className="space-y-3" aria-hidden="true">
          {[0, 1, 2].map((key) => (
            <div
              key={key}
              className="h-24 animate-pulse rounded-card bg-surface-soft"
            />
          ))}
        </div>
      ) : gigs.length === 0 ? (
        <p className="rounded-card border border-dashed border-line bg-surface px-6 py-10 text-center text-[13.5px] text-muted">
          No gigs have been posted yet.
        </p>
      ) : (
        <ul className="space-y-3">
          {gigs.map(({ gig, client }) => (
            <li
              key={gig._id}
              className="rounded-card border border-line bg-card p-5 shadow-card"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-[15px] font-semibold text-ink">
                    <Link href={`/app/gigs/${gig._id}`} className="hover:text-primary">
                      {gig.title}
                    </Link>
                  </h2>
                  <p className="mt-0.5 text-[13px] text-muted">
                    {client.name} · {client.email || "no email"} · posted{" "}
                    {formatDate(gig.createdAt)}
                  </p>
                  <p className="mt-1 text-[12.5px] text-muted">
                    {gig.category} ·{" "}
                    {formatBudget(gig.budgetMinKobo, gig.budgetMaxKobo, gig.budgetType)} ·{" "}
                    {gig.applicationCount} applicant
                    {gig.applicationCount === 1 ? "" : "s"}
                  </p>
                </div>
                <GigStatusBadge status={gig.status} />
              </div>

              {gig.status !== "filled" && gig.status !== "closed" ? (
                <div className="mt-4 border-t border-line pt-3">
                  <button
                    type="button"
                    disabled={busyId === gig._id}
                    onClick={() => void onClose(gig._id, gig.title)}
                    className={buttonClass({ variant: "outline", size: "sm" })}
                  >
                    Close gig
                  </button>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
