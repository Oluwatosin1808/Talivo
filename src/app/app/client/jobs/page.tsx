"use client";

import Link from "next/link";
import { useState } from "react";

import { useMutation, useQuery } from "convex/react";

import { ConversationLink } from "@/components/app/conversation-link";
import { EmptyPanel } from "@/components/app/empty-panel";
import { PageHeader } from "@/components/app/page-header";
import {
  JobStatusBadge,
  PaymentStatusBadge,
} from "@/components/app/status-badge";
import { BriefcaseIcon, LayersIcon } from "@/components/icons";
import { Button, buttonClass } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { errorMessage } from "@/lib/convex-error";
import { formatDate, formatNaira } from "@/lib/format";
import { api } from "../../../../../convex/_generated/api";
import type { Doc } from "../../../../../convex/_generated/dataModel";

type JobRow = {
  job: Doc<"jobs">;
  gig: Doc<"gigs"> | null;
  worker: { name: string; headline: string | null };
  payment: Doc<"payments"> | null;
};

function ClientJobActions({ job }: { job: Doc<"jobs"> }) {
  const completeJob = useMutation(api.jobs.completeJob);
  const cancelJob = useMutation(api.jobs.cancelJob);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run(key: string, action: () => Promise<unknown>) {
    setBusy(key);
    setError(null);
    try {
      await action();
    } catch (caught) {
      setError(
        errorMessage(caught, "That didn’t go through. Please try again."),
      );
    } finally {
      setBusy(null);
    }
  }

  if (job.status === "completed" || job.status === "cancelled") return null;

  return (
    <div className="space-y-2">
      {error ? (
        <p role="alert" className="text-[12.5px] text-danger">
          {error}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-2">
        {job.status === "submitted" ? (
          <Button
            size="sm"
            loading={busy === "complete"}
            onClick={() =>
              void run("complete", () => completeJob({ jobId: job._id }))
            }
          >
            Confirm work is complete
          </Button>
        ) : null}
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => {
            if (
              window.confirm(
                "Cancel this job? The worker will see it as cancelled.",
              )
            ) {
              void run("cancel", () => cancelJob({ jobId: job._id }));
            }
          }}
          className="text-[12.5px] font-medium text-danger hover:underline disabled:opacity-60"
        >
          Cancel job
        </button>
      </div>
    </div>
  );
}

function ClientPaymentActions({
  job,
  payment,
}: {
  job: Doc<"jobs">;
  payment: Doc<"payments"> | null;
}) {
  const markPaid = useMutation(api.jobs.markPaymentPaid);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (payment === null) return null;

  async function onMarkPaid(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await markPaid({ jobId: job._id, paymentNote: note.trim() || undefined });
    } catch (caught) {
      setError(
        errorMessage(caught, "That didn’t go through. Please try again."),
      );
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      {error ? (
        <p role="alert" className="text-[12.5px] text-danger">
          {error}
        </p>
      ) : null}
      {payment.status === "pending" ? (
        <form onSubmit={(event) => void onMarkPaid(event)} className="space-y-2">
          <p className="text-[12.5px] leading-relaxed text-muted">
            Agreed amount: {formatNaira(payment.amountKobo)}, settled outside
            Talivo (for example by bank transfer). Once you’ve sent it, record
            it here so the worker can confirm receipt.
          </p>
          <div className="flex flex-wrap items-end gap-2">
            <Field
              id={`payment-note-${job._id}`}
              label="Reference"
              optional
              hint="e.g. transfer reference, if you have one."
              className="min-w-[12rem] flex-1"
            >
              <Input
                id={`payment-note-${job._id}`}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                maxLength={200}
                placeholder="Optional"
              />
            </Field>
            <Button type="submit" size="sm" loading={busy}>
              I’ve paid
            </Button>
          </div>
        </form>
      ) : null}
      {payment.status === "paid" ? (
        <p className="text-[12.5px] leading-relaxed text-muted">
          Marked paid
          {payment.paidAt !== undefined
            ? ` on ${formatDate(payment.paidAt)}`
            : ""}
          {payment.paymentNote ? ` · Ref: ${payment.paymentNote}` : ""}.
          Waiting for the worker to confirm receipt.
        </p>
      ) : null}
      {payment.status === "confirmed" ? (
        <p className="text-[12.5px] text-muted">
          Payment of {formatNaira(payment.amountKobo)} confirmed received
          {payment.confirmedAt !== undefined
            ? ` on ${formatDate(payment.confirmedAt)}`
            : ""}
          . Settled outside Talivo.
        </p>
      ) : null}
    </div>
  );
}

function JobCard({ row }: { row: JobRow }) {
  const { job, gig, worker, payment } = row;

  return (
    <li className="rounded-card border border-line bg-card p-5 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-[15.5px] leading-snug font-semibold text-ink">
            {gig !== null ? (
              <Link href={`/app/gigs/${gig._id}`} className="hover:text-primary">
                {gig.title}
              </Link>
            ) : (
              "Gig no longer available"
            )}
          </h2>
          <p className="mt-1 text-[13px] text-muted">
            {worker.name}
            {worker.headline ? ` · ${worker.headline}` : ""}
          </p>
        </div>
        <JobStatusBadge status={job.status} />
      </div>

      <dl className="mt-4 grid gap-3 text-[13px] sm:grid-cols-3">
        <div>
          <dt className="text-muted">Agreed rate</dt>
          <dd className="mt-0.5 font-medium text-ink">
            {formatNaira(job.agreedRateKobo)}
          </dd>
        </div>
        <div>
          <dt className="text-muted">Agreed</dt>
          <dd className="mt-0.5 font-medium text-ink">
            {formatDate(job.createdAt)}
          </dd>
        </div>
        <div>
          <dt className="text-muted">Payment</dt>
          <dd className="mt-0.5">
            {payment !== null ? (
              <PaymentStatusBadge status={payment.status} />
            ) : (
              <span className="text-muted">No record</span>
            )}
          </dd>
        </div>
      </dl>

      {job.deliveryNote ? (
        <p className="mt-3 rounded-field bg-surface-soft px-3.5 py-2.5 text-[13px] leading-relaxed text-ink/90">
          <span className="font-medium">Delivery note:</span> {job.deliveryNote}
        </p>
      ) : null}

      {job.status === "cancelled" && job.cancelReason ? (
        <p className="mt-3 text-[13px] text-muted">
          Cancelled — {job.cancelReason}
        </p>
      ) : null}

      <div className="mt-4 space-y-4 border-t border-line pt-4">
        <ClientJobActions job={job} />
        <ClientPaymentActions job={job} payment={payment} />
        <div className="flex flex-wrap gap-2">
          <ConversationLink
            applicationId={job.applicationId}
            label={`Message ${worker.name.split(/\s+/)[0] ?? "worker"}`}
          />
        </div>
      </div>
    </li>
  );
}

export default function ClientJobsPage() {
  const me = useQuery(api.users.currentUser);
  const jobs = useQuery(api.jobs.clientJobs);

  if (me === undefined || jobs === undefined) {
    return (
      <div className="space-y-6" aria-hidden="true">
        <div className="h-20 animate-pulse rounded-card bg-surface-soft" />
        <div className="h-48 animate-pulse rounded-card bg-surface-soft" />
        <div className="h-48 animate-pulse rounded-card bg-surface-soft" />
      </div>
    );
  }
  if (me === null) return null;

  if (me.role !== "client" && me.role !== "both") {
    return (
      <div className="space-y-8">
        <PageHeader title="Jobs" />
        <EmptyPanel
          icon={BriefcaseIcon}
          title="Your account is set up to find work"
          body="Switch to hiring in Settings to post gigs. Jobs you fill will be tracked here."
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

  const awaitingDelivery = jobs.filter(
    (row) =>
      row.job.status === "agreed" || row.job.status === "in_progress",
  ).length;
  const awaitingReview = jobs.filter(
    (row) => row.job.status === "submitted",
  ).length;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Jobs"
        description="Work on gigs you have filled, with delivery and the off-platform payment record tracked in one place."
        actions={
          <Link
            href="/app/client/applicants"
            className={buttonClass({ size: "md" })}
          >
            <LayersIcon className="size-4" />
            Applicants
          </Link>
        }
      />

      {jobs.length > 0 ? (
        <p className="text-[13px] text-muted">
          {awaitingDelivery} in progress · {awaitingReview} awaiting your
          review · {jobs.length} total
        </p>
      ) : null}

      {jobs.length === 0 ? (
        <EmptyPanel
          icon={BriefcaseIcon}
          title="No jobs yet"
          body="When you accept an applicant for a gig, the agreed work, delivery steps and payment record appear here."
          action={
            <Link
              href="/app/client/gigs"
              className={buttonClass({ size: "sm" })}
            >
              <LayersIcon className="size-4" />
              My gigs
            </Link>
          }
        />
      ) : (
        <ul className="space-y-3">
          {jobs.map((row) => (
            <JobCard key={row.job._id} row={row} />
          ))}
        </ul>
      )}

      <p className="max-w-[42rem] text-[12.5px] leading-relaxed text-muted">
        Talivo does not hold or guarantee payment. Pay the agreed amount
        directly, then record it here so both sides share the same trail.
      </p>
    </div>
  );
}
