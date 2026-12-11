import Link from "next/link";
import type { ReactNode } from "react";

import {
  CalendarIcon,
  ClockIcon,
  PinIcon,
  UsersIcon,
} from "@/components/icons";
import { GigStatusBadge } from "@/components/app/status-badge";
import { cn } from "@/lib/cn";
import {
  formatBudget,
  formatDate,
  formatDuration,
} from "@/lib/format";

type GigCardGig = {
  _id: string;
  title: string;
  description: string;
  category: string;
  skills: string[];
  location?: string;
  remote: boolean;
  budgetType: "fixed" | "daily";
  budgetMinKobo: number;
  budgetMaxKobo?: number;
  durationDays?: number;
  deadline?: number;
  status: "draft" | "open" | "closed" | "filled";
  applicationCount: number;
};

function applicantLabel(count: number) {
  if (count === 0) return "No applicants yet";
  if (count === 1) return "1 applicant";
  return `${count} applicants`;
}

export function GigCard({
  gig,
  clientName,
  showStatus = false,
  actions,
  className,
}: {
  gig: GigCardGig;
  clientName?: string;
  showStatus?: boolean;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <article
      className={cn(
        "group flex h-full flex-col rounded-card border border-line bg-card p-5 shadow-card transition-colors hover:border-primary/35",
        className,
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-surface-soft px-2.5 py-0.5 text-[11.5px] font-medium text-muted">
            {gig.category}
          </span>
          {showStatus ? <GigStatusBadge status={gig.status} /> : null}
        </div>
        <p className="tnum text-[14px] font-semibold text-ink">
          {formatBudget(gig.budgetMinKobo, gig.budgetMaxKobo, gig.budgetType)}
        </p>
      </div>

      <h3 className="mt-3 text-[16.5px] leading-snug font-semibold tracking-[-0.01em] text-ink">
        <Link
          href={`/app/gigs/${gig._id}`}
          className="rounded-sm hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          {gig.title}
        </Link>
      </h3>

      <p className="mt-1.5 line-clamp-2 text-[13.5px] leading-relaxed text-muted">
        {gig.description}
      </p>

      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[12.5px] text-muted">
        <li className="flex items-center gap-1.5">
          <PinIcon className="size-3.5 shrink-0" />
          {gig.remote ? "Remote" : gig.location ?? "Location not set"}
        </li>
        {gig.deadline !== undefined ? (
          <li className="flex items-center gap-1.5">
            <CalendarIcon className="size-3.5 shrink-0" />
            Due {formatDate(gig.deadline)}
          </li>
        ) : null}
        {formatDuration(gig.durationDays) !== null ? (
          <li className="flex items-center gap-1.5">
            <ClockIcon className="size-3.5 shrink-0" />
            {formatDuration(gig.durationDays)}
          </li>
        ) : null}
      </ul>

      {gig.skills.length > 0 ? (
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {gig.skills.slice(0, 4).map((skill) => (
            <li
              key={skill}
              className="rounded-full border border-line px-2 py-0.5 text-[11.5px] text-ink/80"
            >
              {skill}
            </li>
          ))}
          {gig.skills.length > 4 ? (
            <li className="px-1 py-0.5 text-[11.5px] text-muted">
              +{gig.skills.length - 4} more
            </li>
          ) : null}
        </ul>
      ) : null}

      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-[12.5px] text-muted">
        <span className="truncate">
          {clientName ?? "Talivo client"}
        </span>
        <span className="flex items-center gap-1.5">
          <UsersIcon className="size-3.5" />
          {applicantLabel(gig.applicationCount)}
        </span>
      </div>

      {actions ? <div className="mt-3 flex flex-wrap gap-2">{actions}</div> : null}
    </article>
  );
}
