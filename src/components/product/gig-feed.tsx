import { cn } from "@/lib/cn";
import { gigs as allGigs, type Gig } from "@/lib/content";
import { GigCard } from "@/components/product/gig-card";
import { Reveal } from "@/components/reveal";
import { SearchIcon } from "@/components/icons";

const filters = [
  { label: "Lagos", active: true },
  { label: "This week", active: false },
  { label: "Photography", active: false },
];

/** The gig discovery feed. */
export function GigFeedPreview({
  gigs = allGigs.slice(0, 4),
  className,
  title = "Gigs for you",
  stagger = true,
}: {
  gigs?: Gig[];
  className?: string;
  title?: string;
  stagger?: boolean;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col", className)}>
      <div className="flex items-center justify-between gap-3">
        <h4 className="text-[13.5px] font-semibold tracking-[-0.01em]">{title}</h4>
        <span className="text-[11.5px] text-subtle">Sample listings</span>
      </div>

      <ul className="mt-2.5 flex gap-2 overflow-hidden" role="list">
        {filters.map((filter) => (
          <li key={filter.label}>
            <span
              className={cn(
                "inline-flex items-center rounded-full border px-2.5 py-1 text-[11.5px] leading-none whitespace-nowrap",
                filter.active
                  ? "border-ink bg-ink text-paper"
                  : "border-line bg-surface text-subtle",
              )}
            >
              {filter.label}
            </span>
          </li>
        ))}
        <li className="ml-auto hidden shrink-0 items-center gap-1.5 text-[11.5px] text-subtle sm:flex">
          <SearchIcon className="size-3.5" />
          Search
        </li>
      </ul>

      <ul className="mt-3 flex flex-col gap-2.5" role="list">
        {gigs.map((gig, i) =>
          stagger ? (
            <Reveal
              as="li"
              key={gig.id}
              style={
                { "--reveal-delay": `${90 + i * 110}ms` } as React.CSSProperties
              }
            >
              <GigCard gig={gig} />
            </Reveal>
          ) : (
            <li key={gig.id}>
              <GigCard gig={gig} />
            </li>
          ),
        )}
      </ul>
    </div>
  );
}
