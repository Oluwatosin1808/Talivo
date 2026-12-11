import { cn } from "@/lib/cn";
import type { Gig } from "@/lib/content";
import { CategoryIcon, ClockIcon, PinIcon } from "@/components/icons";

/** A single gig as it appears in the Talivo feed. */
export function GigCard({
  gig,
  className,
  index = 0,
}: {
  gig: Gig;
  className?: string;
  index?: number;
}) {
  return (
    <article
      className={cn(
        "group rounded-lg border border-line bg-card p-3.5 transition duration-300",
        "hover:-translate-y-0.5 hover:border-ink/20 hover:shadow-[0_10px_28px_-18px_rgba(23,25,23,0.45)]",
        className,
      )}
      style={{ "--card-index": index } as React.CSSProperties}
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="grid size-9 shrink-0 place-items-center rounded-md bg-surface text-ink transition-colors duration-300 group-hover:bg-lime group-hover:text-white"
        >
          <CategoryIcon name={gig.icon} className="size-[18px]" />
        </span>

        <div className="min-w-0 flex-1">
          <h4 className="truncate text-[14.5px] leading-tight font-semibold tracking-[-0.01em]">
            {gig.title}
          </h4>
          <p className="mt-1 flex items-center gap-1 text-[12.5px] text-subtle">
            <PinIcon className="size-3.5 shrink-0" />
            <span className="truncate">{gig.location}</span>
          </p>
        </div>

        <p className="tnum shrink-0 text-[15px] leading-none font-semibold">
          {gig.price}
        </p>
      </div>

      <p className="mt-2.5 line-clamp-2 text-[12.5px] leading-[1.55] text-muted">
        {gig.summary}
      </p>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-2.5">
        <span className="truncate rounded-full bg-surface px-2.5 py-1 text-[11px] text-subtle">
          {gig.category}
        </span>
        <span className="flex shrink-0 items-center gap-1 text-[11.5px] text-subtle">
          <ClockIcon className="size-3.5" />
          {gig.duration}
        </span>
      </div>
    </article>
  );
}
