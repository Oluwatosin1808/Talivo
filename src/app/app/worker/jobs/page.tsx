"use client";

import Link from "next/link";
import { useState } from "react";

import { useMutation, useQuery } from "convex/react";

import { ConversationLink } from "@/components/app/conversation-link";
import { EmptyPanel } from "@/components/app/empty-panel";
import { JobReviewSection } from "@/components/app/job-review";
import { PageHeader } from "@/components/app/page-header";
import {
  JobStatusBadge,
  PaymentStatusBadge,
} from "@/components/app/status-badge";
import { BriefcaseIcon, CompassIcon } from "@/components/icons";
import { Button, buttonClass } from "@/components/ui/button";
import { Field, Textarea } from "@/components/ui/field";
import { errorMessage } from "@/lib/convex-error";
import { formatDate, formatNaira } from "@/lib/format";
import { api } from "../../../../../convex/_generated/api";
import type { Doc } from "../../../../../convex/_generated/dataModel";

type JobRow = {
  job: Doc<"jobs">;
  gig: Doc<"gigs"> | null;
  client: { name: string; headline: string | null };
  payment: Doc<"payments"> | null;
};

function WorkerJobActions({ job }: { job: Doc<"jobs"> }) {
  const startJob = useMutation(api.jobs.startJob);
  const submitJob = useMutation(api.jobs.submitJob);
  const cancelJob = useMutation(api.jobs.cancelJob);

  const [note, setNote] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run(key: string, action: () => Promise<unknown>) {
    setBusy(key);
    setError(null);
    try {
      await action();
    } catch (caught) {
      setError(
        errorMessage(caught, "That action didn’t go through. Please try again."),
      );
    } finally {
      setBusy(null);
    }
  }

  if (job.status === "completed" || job.status === "cancelled") return null;

  return (
    <div className="space-y-3">
      {error ? (
        <p role="alert" className="text-[12.5px] text-danger">
          {error}
        </p>
      ) : null}

      {job.status === "agreed" ? (
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            loading={busy === "start"}
            onClick={() =>
              void run("start", () => startJob({ jobId: job._id }))
            }
          >
            Start work
          </Button>
        </div>
      ) : null}

      {job.status === "agreed" || job.status === "in_progress" ? (
        <form
          className="space-y-2"
          onSubmit={(event) => {
            event.preventDefault();
            void run("submit", () =>
              submitJob({ jobId: job._id, deliveryNote: note.trim() || undefined }),
            );
          }}
        >
          <Field
            id={`delivery-note-${job._id}`}
            label="Delivery note"
            optional
            hint="Tell the client what you delivered and where to find it."
          >
            <Textarea
              id={`delivery-note-${job._id}`}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              rows={3}
              maxLength={1000}
              placeholder="Finished the edited photos and shared the folder link in messages."
            />
          </Field>
          <Button type="submit" size="sm" loading={busy === "submit"}>
            Submit work
          </Button>
        </form>
      ) : null}

      <div>
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => {
            if (
              window.confirm(
                "Cancel this job? The client will see it as cancelled.",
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

function WorkerPaymentActions({ job, payment }: { job: Doc<"jobs">; payment: Doc<"payments"> | null }) {
  const confirmPayment = useMutation(api.jobs.confirmPaymentReceived);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (payment === null) return null;

  async function onConfirm() {
    setBusy(true);
    setError(null);
    try {
      await confirmPayment({ jobId: job._id });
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
        <p className="text-[12.5px] leading-relaxed text-muted">
          Payment is agreed at {formatNaira(payment.amountKobo)}.
          {payment.provider === "mock"
            ? " The client is paying with the mock provider (demo — no real money moves), then marks it paid here."
            : payment.provider === "paystack"
              ? " The client pays through Paystack checkout, then marks it paid here."
              : " The client marks it paid here once sent outside Talivo — you’ll confirm receipt when it lands."}
        </p>
      ) : null}
      {payment.status === "paid" ? (
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" loading={busy} onClick={() => void onConfirm()}>
            Confirm I received payment
          </Button>
          <p className="text-[12.5px] text-muted">
            {payment.paidAt !== undefined
              ? `Marked paid ${formatDate(payment.paidAt)}.`
              : "Marked paid by the client."}{" "}
            {payment.provider === "mock"
              ? "This was a mock payment — no real money moved."
              : "Only confirm when the money is actually in your account."}
          </p>
        </div>
      ) : null}
      {payment.status === "confirmed" ? (
        <p className="text-[12.5px] text-muted">
          Payment of {formatNaira(payment.amountKobo)} confirmed received
          {payment.confirmedAt !== undefined
            ? ` on ${formatDate(payment.confirmedAt)}`
            : ""}
          . {payment.provider === "mock"
            ? "Mock provider — no real money moved."
            : payment.provider === "paystack"
              ? "Paid via Paystack."
              : "Settled outside Talivo."}
        </p>
      ) : null}
    </div>
  );
}

function JobCard({ row }: { row: JobRow }) {
  const { job, gig, client, payment } = row;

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
            {client.name}
            {client.headline ? ` · ${client.headline}` : ""}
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

      {job.changeRequestNote ? (
        <p className="mt-3 rounded-field border border-warning/30 bg-warning/5 px-3.5 py-2.5 text-[13px] leading-relaxed text-ink/90">
          <span className="font-medium">Changes requested:</span>{" "}
          {job.changeRequestNote}
        </p>
      ) : null}

      {job.status === "cancelled" && job.cancelReason ? (
        <p className="mt-3 text-[13px] text-muted">
          Cancelled — {job.cancelReason}
        </p>
      ) : null}

      <div className="mt-4 space-y-4 border-t border-line pt-4">
        <WorkerJobActions job={job} />
        <WorkerPaymentActions job={job} payment={payment} />
        <JobReviewSection job={job} />
        <div className="flex flex-wrap gap-2">
          <ConversationLink
            applicationId={job.applicationId}
            label={`Message ${client.name.split(/\s+/)[0] ?? "client"}`}
          />
        </div>
      </div>
    </li>
  );
}

export default function WorkerJobsPage() {
  const me = useQuery(api.users.currentUser);
  const jobs = useQuery(api.jobs.myJobs);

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

  if (me.role !== "worker" && me.role !== "both") {
    return (
      <div className="space-y-8">
        <PageHeader title="My jobs" />
        <EmptyPanel
          icon={BriefcaseIcon}
          title="Your account is set up to hire"
          body="Switch to finding work in Settings to apply for gigs and track the work you have agreed to here."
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

  const activeJobs = jobs.filter(
    (row) => row.job.status === "agreed" || row.job.status === "in_progress",
  ).length;

  return (
    <div className="space-y-8">
      <PageHeader
        title="My jobs"
        description="Work you have agreed to do, with delivery and payment tracked separately. Payment is settled outside Talivo between you and the client."
        actions={
          <Link href="/app/gigs" className={buttonClass({ size: "md" })}>
            <CompassIcon className="size-4" />
            Find gigs
          </Link>
        }
      />

      {jobs.length > 0 ? (
        <p className="text-[13px] text-muted">
          {activeJobs} active · {jobs.length} total
        </p>
      ) : null}

      {jobs.length === 0 ? (
        <EmptyPanel
          icon={BriefcaseIcon}
          title="No jobs yet"
          body="Once a client accepts your application, the agreed work, delivery steps and the payment record appear here."
          action={
            <Link href="/app/worker/applications" className={buttonClass({ size: "sm" })}>
              Track your applications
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
        Talivo does not hold or guarantee payment. Keep delivery details in
        messages, and only confirm receipt once the money is in your account.
      </p>
    </div>
  );
}
