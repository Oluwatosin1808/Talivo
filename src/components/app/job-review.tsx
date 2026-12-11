"use client";

import { useState } from "react";

import { useMutation, useQuery } from "convex/react";

import { StarIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Field, Textarea } from "@/components/ui/field";
import { cn } from "@/lib/cn";
import { errorMessage } from "@/lib/convex-error";
import { api } from "../../../convex/_generated/api";
import type { Doc } from "../../../convex/_generated/dataModel";

/** Five stars; filled up to `value` (rounded). Decorative when `value` is null. */
export function RatingStars({
  value,
  className,
}: {
  value: number | null;
  className?: string;
}) {
  const filled = value === null ? 0 : Math.round(value);
  return (
    <span
      className={cn("inline-flex items-center gap-0.5", className)}
      role="img"
      aria-label={
        value === null ? "No ratings yet" : `Rated ${value} out of 5`
      }
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <StarIcon
          key={star}
          className={cn(
            "size-3.5",
            star <= filled ? "text-primary" : "text-line",
          )}
          fill={star <= filled ? "currentColor" : "none"}
        />
      ))}
    </span>
  );
}

/**
 * Review prompt shown on a completed job: the viewer's own review if they
 * have left one, otherwise a star picker plus optional comment.
 */
export function JobReviewSection({ job }: { job: Doc<"jobs"> }) {
  const myReview = useQuery(api.reviews.myReviewForJob, { jobId: job._id });
  const createReview = useMutation(api.reviews.createReview);

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (job.status !== "completed") return null;
  if (myReview === undefined) return null;

  if (myReview !== null) {
    return (
      <div className="rounded-field bg-surface-soft px-3.5 py-3">
        <p className="flex items-center gap-2 text-[12.5px] font-medium text-ink">
          Your review <RatingStars value={myReview.rating} />
        </p>
        {myReview.comment ? (
          <p className="mt-1 text-[13px] leading-relaxed text-muted">
            {myReview.comment}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <form
      className="space-y-2.5"
      onSubmit={async (event) => {
        event.preventDefault();
        setError(null);
        if (rating === 0) {
          setError("Choose a star rating first.");
          return;
        }
        setBusy(true);
        try {
          await createReview({
            jobId: job._id,
            rating,
            comment: comment.trim() || undefined,
          });
        } catch (caught) {
          setError(
            errorMessage(caught, "We couldn’t save your review. Try again."),
          );
          setBusy(false);
        }
      }}
    >
      <div>
        <span className="text-[12.5px] font-medium text-ink">
          Rate this job
        </span>
        <div className="mt-1 flex items-center gap-1" role="radiogroup" aria-label="Star rating">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              role="radio"
              aria-checked={rating === star}
              aria-label={`${star} star${star === 1 ? "" : "s"}`}
              onClick={() => setRating(star)}
              className="rounded p-0.5 transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-primary"
            >
              <StarIcon
                className={cn(
                  "size-5",
                  star <= rating ? "text-primary" : "text-line",
                )}
                fill={star <= rating ? "currentColor" : "none"}
              />
            </button>
          ))}
        </div>
      </div>

      <Field id={`review-comment-${job._id}`} label="Comment" optional>
        <Textarea
          id={`review-comment-${job._id}`}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          rows={2}
          maxLength={600}
          placeholder="How did it go?"
        />
      </Field>

      {error ? (
        <p role="alert" className="text-[12.5px] text-danger">
          {error}
        </p>
      ) : null}

      <Button type="submit" size="sm" variant="secondary" loading={busy}>
        Post review
      </Button>
    </form>
  );
}
