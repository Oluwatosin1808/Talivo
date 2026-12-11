import { cn } from "@/lib/cn";
import { jobStatusSteps } from "@/lib/content";
import { CheckIcon, WalletIcon } from "@/components/icons";

/** Where a gig currently stands — shown to both the worker and the client. */
export function ApplicationStatus({
  className,
  gigTitle = "Event Photographer",
}: {
  className?: string;
  gigTitle?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-xl border border-line bg-card p-4",
        "shadow-[0_1px_2px_rgba(23,25,23,0.05),0_18px_44px_-26px_rgba(23,25,23,0.4)]",
        className,
      )}
      aria-label="Job status preview"
    >
      <header className="flex items-baseline justify-between gap-3">
        <h4 className="text-[13.5px] font-semibold tracking-[-0.01em]">
          Job status
        </h4>
        <span className="truncate text-[12px] text-subtle">{gigTitle}</span>
      </header>

      <ol className="mt-3.5">
        {jobStatusSteps.map((step, i) => {
          const isLast = i === jobStatusSteps.length - 1;
          return (
            <li key={step.label} className="relative flex gap-3">
              <div className="flex flex-col items-center">
                <span
                  aria-hidden="true"
                  className={cn(
                    "grid size-[18px] shrink-0 place-items-center rounded-full border transition-colors",
                    step.state === "done" && "border-ink bg-ink text-lavender-soft",
                    step.state === "current" &&
                      "border-ink bg-lime text-white shadow-[0_0_0_4px_rgba(93,63,211,0.28)]",
                    step.state === "upcoming" && "border-line bg-paper text-line",
                  )}
                >
                  {step.state === "done" ? (
                    <CheckIcon className="size-3" strokeWidth={2.5} />
                  ) : step.state === "current" ? (
                    <span className="size-1.5 rounded-full bg-ink" />
                  ) : null}
                </span>
                {!isLast ? (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "my-1 w-px flex-1",
                      step.state === "done" ? "bg-ink/30" : "bg-line",
                    )}
                  />
                ) : null}
              </div>

              <div className={cn("pb-3.5", isLast && "pb-0")}>
                <p
                  className={cn(
                    "text-[13px] leading-tight",
                    step.state === "upcoming" ? "text-muted" : "font-medium",
                  )}
                >
                  {step.label}
                </p>
                {step.state === "current" ? (
                  <p className="mt-0.5 text-[11.5px] text-subtle">
                    Started today · Saturday call time
                  </p>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** Agreed price and where payment stands for the gig. */
export function PaymentStatus({
  className,
  price = "₦45,000",
  gigTitle = "Event Photographer · one-day gig",
}: {
  className?: string;
  price?: string;
  gigTitle?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-xl border border-line bg-card p-4",
        "shadow-[0_1px_2px_rgba(23,25,23,0.05),0_18px_44px_-26px_rgba(23,25,23,0.4)]",
        className,
      )}
      aria-label="Payment preview"
    >
      <header className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-[12.5px] font-medium">
          <WalletIcon className="size-4 text-muted" />
          Payment
        </span>
        <span className="rounded-full bg-surface px-2 py-0.5 text-[11px] text-subtle">
          Agreed price
        </span>
      </header>

      <p className="tnum mt-2.5 font-display text-[28px] leading-none font-medium tracking-[-0.02em]">
        {price}
      </p>
      <p className="mt-1.5 truncate text-[12px] text-subtle">{gigTitle}</p>

      <div className="mt-3.5 space-y-1.5 border-t border-line pt-3">
        {[
          { label: "Price agreed before work starts", state: "done" },
          { label: "Work in progress", state: "current" },
          { label: "Payment follows the agreed gig process", state: "upcoming" },
        ].map((row) => (
          <p key={row.label} className="flex items-start gap-2 text-[12px]">
            <span
              aria-hidden="true"
              className={cn(
                "mt-1.5 size-1.5 shrink-0 rounded-full",
                row.state === "upcoming" ? "bg-line" : "bg-ink",
              )}
            />
            <span className={row.state === "upcoming" ? "text-subtle" : "text-ink"}>
              {row.label}
            </span>
          </p>
        ))}
      </div>
    </section>
  );
}
