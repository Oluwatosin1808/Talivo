import { cn } from "@/lib/cn";
import { StarIcon } from "@/components/icons";

const breakdown = [
  { stars: 5, value: 78 },
  { stars: 4, value: 15 },
  { stars: 3, value: 5 },
  { stars: 2, value: 1 },
  { stars: 1, value: 1 },
];

/** How reputation will show up on a worker profile. */
export function ReputationCard({ className }: { className?: string }) {
  return (
    <section
      className={cn(
        "rounded-xl border border-line bg-card p-4",
        "shadow-[0_1px_2px_rgba(23,25,23,0.05),0_18px_44px_-26px_rgba(23,25,23,0.4)]",
        className,
      )}
      aria-label="Reputation preview"
    >
      <header className="flex items-baseline justify-between gap-3">
        <h4 className="text-[13.5px] font-semibold tracking-[-0.01em]">
          Reputation
        </h4>
        <span className="text-[11px] text-subtle">Sample data</span>
      </header>

      <div className="mt-3 flex items-end gap-3">
        <p className="tnum font-display text-[34px] leading-none font-medium tracking-[-0.02em]">
          4.8
        </p>
        <div className="pb-1">
          <div className="flex gap-0.5 text-ink" aria-hidden="true">
            {Array.from({ length: 5 }).map((_, i) => (
              <StarIcon key={i} className="size-3.5" />
            ))}
          </div>
          <p className="mt-1 text-[11.5px] text-subtle">
            Illustrative rating · sample reviews
          </p>
        </div>
      </div>

      <ul className="mt-3.5 space-y-1.5" role="list">
        {breakdown.map((row) => (
          <li key={row.stars} className="flex items-center gap-2.5">
            <span className="tnum flex w-6 shrink-0 items-center gap-0.5 text-[11px] text-subtle">
              {row.stars}
              <StarIcon className="size-2.5" />
            </span>
            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface">
              <span
                className="block h-full rounded-full bg-ink"
                style={{ width: `${row.value}%` }}
              />
            </span>
            <span className="tnum w-7 shrink-0 text-right text-[11px] text-subtle">
              {row.value}%
            </span>
          </li>
        ))}
      </ul>

      <p className="mt-3.5 border-t border-line pt-3 text-[12px] text-muted">
        Reviews are collected after each completed gig and sit next to every
        future application.
      </p>
    </section>
  );
}
