"use client";

import { useState } from "react";

import { useMutation, useQuery } from "convex/react";

import { RatingStars } from "@/components/app/job-review";
import { PageHeader } from "@/components/app/page-header";
import { buttonClass } from "@/components/ui/button";
import { errorMessage } from "@/lib/convex-error";
import { formatDate } from "@/lib/format";
import { api } from "../../../../convex/_generated/api";
import type { Id } from "../../../../convex/_generated/dataModel";

export default function AdminReviewsPage() {
  const reviews = useQuery(api.admin.listReviews);
  const deleteReview = useMutation(api.admin.deleteReview);
  const [busyId, setBusyId] = useState<Id<"reviews"> | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onDelete(reviewId: Id<"reviews">) {
    if (!window.confirm("Delete this review? This cannot be undone.")) return;
    setBusyId(reviewId);
    setError(null);
    try {
      await deleteReview({ reviewId });
    } catch (caught) {
      setError(errorMessage(caught, "That didn’t go through."));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Reviews"
        description="All ratings left on Talivo. Delete a review only when it breaks the rules — deletions are audited."
      />

      {error ? (
        <p
          role="alert"
          className="rounded-field border border-danger/30 bg-danger/5 px-4 py-3 text-[13.5px] text-danger"
        >
          {error}
        </p>
      ) : null}

      {reviews === undefined ? (
        <div className="space-y-3" aria-hidden="true">
          {[0, 1, 2].map((key) => (
            <div
              key={key}
              className="h-24 animate-pulse rounded-card bg-surface-soft"
            />
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <p className="rounded-card border border-dashed border-line bg-surface px-6 py-10 text-center text-[13.5px] text-muted">
          No reviews yet.
        </p>
      ) : (
        <ul className="space-y-3">
          {reviews.map(({ review, reviewer, reviewee }) => (
            <li
              key={review._id}
              className="rounded-card border border-line bg-card p-5 shadow-card"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 text-[13.5px] text-ink">
                    <RatingStars value={review.rating} />
                    <span className="font-medium">{review.rating}/5</span>
                  </p>
                  {review.comment ? (
                    <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink/90">
                      {review.comment}
                    </p>
                  ) : null}
                  <p className="mt-1.5 text-[12.5px] text-muted">
                    {reviewer.email || reviewer.name} →{" "}
                    {reviewee.email || reviewee.name} ·{" "}
                    {formatDate(review.createdAt)}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busyId === review._id}
                  onClick={() => void onDelete(review._id)}
                  className={buttonClass({ variant: "ghost", size: "sm" })}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
