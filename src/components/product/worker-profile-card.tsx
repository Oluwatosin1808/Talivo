import { cn } from "@/lib/cn";
import type { Worker } from "@/lib/content";
import { PinIcon, StarIcon } from "@/components/icons";

/** A worker profile as it appears to someone hiring. */
export function WorkerProfileCard({
  worker,
  className,
  footer,
}: {
  worker: Worker;
  className?: string;
  footer?: React.ReactNode;
}) {
  return (
    <article
      className={cn(
        "rounded-xl border border-line bg-card p-4",
        "shadow-[0_1px_2px_rgba(23,25,23,0.05),0_18px_44px_-26px_rgba(23,25,23,0.4)]",
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="grid size-10 shrink-0 place-items-center rounded-full bg-ink font-display text-[15px] leading-none font-medium text-lavender-soft"
        >
          {worker.initials}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h4 className="truncate text-[15px] leading-tight font-semibold tracking-[-0.01em]">
              {worker.name}
            </h4>
            <span className="tnum flex shrink-0 items-center gap-1 rounded-full bg-lime px-2 py-0.5 text-[11.5px] leading-none font-semibold text-white">
              <StarIcon className="size-3" />
              {worker.rating}
            </span>
          </div>
          <p className="mt-1 truncate text-[12.5px] text-muted">{worker.role}</p>
          <p className="mt-1 flex items-center gap-1 text-[12px] text-subtle">
            <PinIcon className="size-3.5" />
            {worker.location}
          </p>
        </div>
      </div>

      <ul className="mt-3 flex flex-wrap gap-1.5">
        {worker.skills.map((skill) => (
          <li
            key={skill}
            className="rounded-full border border-line bg-surface px-2.5 py-1 text-[11.5px] text-subtle"
          >
            {skill}
          </li>
        ))}
      </ul>

      {footer ? (
        <div className="mt-3 border-t border-line pt-3 text-[12.5px] text-muted">
          {footer}
        </div>
      ) : null}
    </article>
  );
}
