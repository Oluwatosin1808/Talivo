"use client";

import { useQuery } from "convex/react";

import { JobStatusBadge } from "@/components/app/status-badge";
import { PageHeader } from "@/components/app/page-header";
import { formatDate, formatNaira } from "@/lib/format";
import { api } from "../../../../convex/_generated/api";

export default function AdminJobsPage() {
  const jobs = useQuery(api.admin.listJobs);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Jobs"
        description="Agreed work across the marketplace. Read-only oversight — job actions belong to the two parties."
      />

      {jobs === undefined ? (
        <div className="space-y-3" aria-hidden="true">
          {[0, 1, 2].map((key) => (
            <div
              key={key}
              className="h-24 animate-pulse rounded-card bg-surface-soft"
            />
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <p className="rounded-card border border-dashed border-line bg-surface px-6 py-10 text-center text-[13.5px] text-muted">
          No jobs yet. Jobs appear when a client accepts an application.
        </p>
      ) : (
        <ul className="space-y-3">
          {jobs.map(({ job, gigTitle, client, worker }) => (
            <li
              key={job._id}
              className="rounded-card border border-line bg-card p-5 shadow-card"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-[15px] font-semibold text-ink">{gigTitle}</h2>
                  <p className="mt-0.5 text-[13px] text-muted">
                    {client.name} ({client.email || "no email"}) → {worker.name} (
                    {worker.email || "no email"})
                  </p>
                  <p className="mt-1 text-[12.5px] text-muted">
                    Agreed {formatNaira(job.agreedRateKobo)} · created{" "}
                    {formatDate(job.createdAt)}
                    {job.completedAt !== undefined
                      ? ` · completed ${formatDate(job.completedAt)}`
                      : ""}
                  </p>
                </div>
                <JobStatusBadge status={job.status} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
