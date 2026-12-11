"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

import { useQuery } from "convex/react";

import { EmptyPanel } from "@/components/app/empty-panel";
import { RatingStars } from "@/components/app/job-review";
import { UserIcon } from "@/components/icons";
import { buttonClass } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { formatAverageRating, formatDate } from "@/lib/format";
import { api } from "../../../../../convex/_generated/api";
import type { Id } from "../../../../../convex/_generated/dataModel";

const roleLabels = {
  worker: "Looking for work",
  client: "Hiring",
  both: "Hiring and working",
} as const;

function Definition({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-[12px] font-medium tracking-[0.1em] text-muted uppercase">
        {label}
      </dt>
      <dd className="mt-1 text-[14px] leading-relaxed text-ink">{children}</dd>
    </div>
  );
}

export default function PublicProfilePage() {
  const params = useParams<{ id: string }>();
  const userId = params.id as Id<"users">;

  const me = useQuery(api.users.currentUser);
  const profile = useQuery(api.profiles.getPublicProfile, { userId });
  const reviews = useQuery(api.reviews.listForUser, { userId, limit: 20 });

  if (me === undefined || profile === undefined || reviews === undefined) {
    return (
      <div className="space-y-6" aria-hidden="true">
        <div className="h-32 animate-pulse rounded-card bg-surface-soft" />
        <div className="h-56 animate-pulse rounded-card bg-surface-soft" />
      </div>
    );
  }

  if (me === null) return null;

  if (profile === null) {
    return (
      <EmptyPanel
        icon={UserIcon}
        title="Profile not available"
        body="This member may have been removed, or their profile is not public."
        action={
          <Link
            href="/app/workers"
            className={buttonClass({ variant: "outline", size: "sm" })}
          >
            Browse workers
          </Link>
        }
      />
    );
  }

  const { user, workerProfile, clientProfile, rating, completedJobs } = profile;
  const isSelf = me._id === user._id;

  return (
    <div className="space-y-6">
      <Link
        href="/app/workers"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-muted transition-colors hover:text-ink"
      >
        ← Browse workers
      </Link>

      <Card>
        <CardBody>
          <div className="flex flex-wrap items-start gap-4">
            <span
              aria-hidden="true"
              className="grid size-16 shrink-0 place-items-center rounded-full bg-primary/10 text-[20px] font-semibold text-primary"
            >
              {(user.name.trim()[0] ?? "T").toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <h1 className="font-display text-[26px] leading-tight tracking-[-0.02em] text-ink">
                {user.name}
              </h1>
              <p className="mt-0.5 text-[14px] text-muted">
                {user.headline ?? roleLabels[user.role]}
                {user.location ? ` · ${user.location}` : ""}
              </p>
              <p className="mt-1 text-[12.5px] text-muted">
                Member since {formatDate(user.createdAt)} · {roleLabels[user.role]}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
                <span className="flex items-center gap-2 text-[13px] text-ink">
                  <RatingStars value={rating.average} />
                  {rating.average !== null ? (
                    <span className="font-medium">
                      {formatAverageRating(rating.average)} · {rating.count}{" "}
                      review{rating.count === 1 ? "" : "s"}
                    </span>
                  ) : (
                    <span className="text-muted">No reviews yet</span>
                  )}
                </span>
                <span className="text-[13px] text-muted">
                  {completedJobs} completed job{completedJobs === 1 ? "" : "s"}
                </span>
              </div>
            </div>
            {isSelf ? (
              <Link
                href="/app/profile"
                className={buttonClass({ variant: "secondary", size: "sm" })}
              >
                This is you — view your profile
              </Link>
            ) : null}
          </div>

          {user.bio ? (
            <p className="mt-5 max-w-[46rem] text-[14px] leading-relaxed whitespace-pre-line text-ink/90">
              {user.bio}
            </p>
          ) : null}
        </CardBody>
      </Card>

      {workerProfile !== null ? (
        <Card>
          <CardHeader title="Work" description="Skills and availability shared for gigs." />
          <CardBody>
            <dl className="grid gap-6 sm:grid-cols-2">
              <Definition label="Skills">
                {workerProfile.skills.length > 0 ? (
                  <span className="flex flex-wrap gap-1.5">
                    {workerProfile.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full bg-violet-soft px-2.5 py-0.5 text-[12.5px] text-primary"
                      >
                        {skill}
                      </span>
                    ))}
                  </span>
                ) : (
                  "None added"
                )}
              </Definition>
              <Definition label="Categories">
                {workerProfile.categories.length > 0
                  ? workerProfile.categories.join(", ")
                  : "None added"}
              </Definition>
              <Definition label="Availability">
                {workerProfile.availability ?? "Not set"}
              </Definition>
              <Definition label="Experience">
                {workerProfile.yearsExperience !== undefined
                  ? `${workerProfile.yearsExperience} ${workerProfile.yearsExperience === 1 ? "year" : "years"}`
                  : "Not set"}
              </Definition>
              {workerProfile.portfolioUrl ? (
                <Definition label="Portfolio">
                  <a
                    href={workerProfile.portfolioUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="break-all text-primary hover:underline"
                  >
                    {workerProfile.portfolioUrl}
                  </a>
                </Definition>
              ) : null}
            </dl>
          </CardBody>
        </Card>
      ) : null}

      {clientProfile !== null ? (
        <Card>
          <CardHeader title="Hiring" description="How this member presents when posting gigs." />
          <CardBody>
            <dl className="grid gap-6 sm:grid-cols-2">
              <Definition label="Company">
                {clientProfile.companyName?.trim() || "Not added"}
              </Definition>
              <Definition label="What they do">
                {clientProfile.companyType?.trim() || "Not added"}
              </Definition>
              <Definition label="Hiring categories">
                {clientProfile.hireCategories.length > 0
                  ? clientProfile.hireCategories.join(", ")
                  : "None added"}
              </Definition>
              {clientProfile.website ? (
                <Definition label="Website">
                  <a
                    href={clientProfile.website}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="break-all text-primary hover:underline"
                  >
                    {clientProfile.website}
                  </a>
                </Definition>
              ) : null}
            </dl>
          </CardBody>
        </Card>
      ) : null}

      <Card>
        <CardHeader
          title="Reviews"
          description={
            rating.average !== null
              ? `Rated ${formatAverageRating(rating.average)} out of 5 from ${rating.count} review${rating.count === 1 ? "" : "s"}.`
              : "Reviews appear here after completed jobs."
          }
        />
        <CardBody className="px-0 py-0">
          {reviews.length === 0 ? (
            <p className="px-5 py-6 text-[13.5px] text-muted">
              No reviews yet. Reviews are left after a job is confirmed
              complete.
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {reviews.map(({ review, reviewerName, gigTitle }) => (
                <li key={review._id} className="px-5 py-4">
                  <p className="flex flex-wrap items-center gap-2 text-[13px] text-ink">
                    <RatingStars value={review.rating} />
                    <span className="font-medium">{reviewerName}</span>
                    <span className="text-muted">· {gigTitle}</span>
                    <span className="text-muted">· {formatDate(review.createdAt)}</span>
                  </p>
                  {review.comment ? (
                    <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink/90">
                      {review.comment}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
