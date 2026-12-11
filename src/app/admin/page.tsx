"use client";

import { useQuery } from "convex/react";

import { PageHeader } from "@/components/app/page-header";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { formatDate } from "@/lib/format";
import { api } from "../../../convex/_generated/api";

export default function AdminOverviewPage() {
  const stats = useQuery(api.admin.stats);

  if (stats === undefined) {
    return (
      <div className="space-y-6" aria-hidden="true">
        <div className="h-20 animate-pulse rounded-card bg-surface-soft" />
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((key) => (
            <div
              key={key}
              className="h-28 animate-pulse rounded-card bg-surface-soft"
            />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-card bg-surface-soft" />
      </div>
    );
  }

  const groups: { title: string; stats: { label: string; value: number }[] }[] = [
    {
      title: "Accounts",
      stats: [
        { label: "Users", value: stats.users },
        { label: "Administrators", value: stats.admins },
        { label: "Suspended", value: stats.suspended },
        { label: "Waitlist signups", value: stats.waitlist },
      ],
    },
    {
      title: "Marketplace",
      stats: [
        { label: "Open gigs", value: stats.gigsOpen },
        { label: "Filled gigs", value: stats.gigsFilled },
        { label: "Total gigs", value: stats.gigsTotal },
        { label: "Reviews", value: stats.reviews },
      ],
    },
    {
      title: "Jobs & payments",
      stats: [
        { label: "Active jobs", value: stats.jobsActive },
        { label: "Awaiting client review", value: stats.jobsSubmitted },
        { label: "Completed jobs", value: stats.jobsCompleted },
        { label: "Payments pending", value: stats.paymentsPending },
      ],
    },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        title="Admin overview"
        description="Live counts from the marketplace database, and the most recent audited actions."
      />

      <div className="grid gap-4 lg:grid-cols-3">
        {groups.map((group) => (
          <Card key={group.title}>
            <CardHeader title={group.title} />
            <CardBody className="px-0 py-0">
              <dl>
                {group.stats.map((stat, index) => (
                  <div
                    key={stat.label}
                    className={
                      "flex items-center justify-between px-5 py-3 " +
                      (index > 0 ? "border-t border-line" : "")
                    }
                  >
                    <dt className="text-[13px] text-muted">{stat.label}</dt>
                    <dd className="tnum font-display text-[20px] leading-none text-ink">
                      {stat.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </CardBody>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader
          title="Recent activity"
          description="The latest entries from the audit log. Every admin action is recorded here."
        />
        <CardBody className="px-0 py-0">
          {stats.recentAudit.length === 0 ? (
            <p className="px-5 py-6 text-[13.5px] text-muted">
              No audited actions yet.
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {stats.recentAudit.map((entry) => (
                <li
                  key={entry._id}
                  className="flex flex-wrap items-baseline justify-between gap-2 px-5 py-3"
                >
                  <span className="text-[13px] text-ink">
                    <span className="font-medium">{entry.action}</span>{" "}
                    <span className="text-muted">· {entry.entityType}</span>
                  </span>
                  <span className="text-[12px] text-muted">
                    {formatDate(entry.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
