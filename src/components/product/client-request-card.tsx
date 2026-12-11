import { cn } from "@/lib/cn";
import { CategoryIcon } from "@/components/icons";

/** What a hirer posts — shown as a structured gig request. */
export function ClientRequestCard({
  className,
  title = "Photographer for a product launch",
  brief = "Two-venue coverage, Ikeja to Victoria Island. Edited selects within 48 hours.",
}: {
  className?: string;
  title?: string;
  brief?: string;
}) {
  const details = [
    { label: "Location", value: "Lagos" },
    { label: "Date", value: "Sat 14 Dec" },
    { label: "Budget", value: "₦40,000 – ₦50,000" },
    { label: "Duration", value: "One day" },
  ];

  return (
    <article
      className={cn(
        "rounded-xl border border-line bg-card p-4",
        "shadow-[0_1px_2px_rgba(23,25,23,0.05),0_18px_44px_-26px_rgba(23,25,23,0.4)]",
        className,
      )}
    >
      <header className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="grid size-9 shrink-0 place-items-center rounded-md bg-lime text-white"
        >
          <CategoryIcon name="camera" className="size-[18px]" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[11.5px] text-subtle">Posted gig</p>
          <h4 className="mt-0.5 text-[15px] leading-snug font-semibold tracking-[-0.01em]">
            {title}
          </h4>
        </div>
      </header>

      <p className="mt-2.5 text-[12.5px] leading-[1.55] text-muted">{brief}</p>

      <dl className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-line pt-3.5">
        {details.map((detail) => (
          <div key={detail.label}>
            <dt className="text-[11px] text-subtle">{detail.label}</dt>
            <dd className="tnum mt-0.5 text-[12.5px] font-medium">
              {detail.value}
            </dd>
          </div>
        ))}
      </dl>

      <footer className="mt-3.5 flex items-center justify-between gap-3 border-t border-line pt-3">
        <span className="flex items-center gap-1.5 text-[11.5px] text-subtle">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-lime" />
          Applications open
        </span>
        <span className="rounded-full bg-ink px-3 py-1.5 text-[11.5px] leading-none text-paper">
          Review workers
        </span>
      </footer>
    </article>
  );
}

/** Preview of the gig posting flow — read-only, nothing is submitted. */
export function PostGigFormPreview({ className }: { className?: string }) {
  const fields = [
    { label: "What do you need done?", value: "Event crew for a 200-guest reception" },
    { label: "Where and when?", value: "Ikeja · Sat 14 Dec · 8am – 6pm" },
    { label: "Budget", value: "₦40,000" },
  ];

  return (
    <div
      className={cn(
        "rounded-xl border border-line bg-card p-4",
        "shadow-[0_1px_2px_rgba(23,25,23,0.05),0_18px_44px_-26px_rgba(23,25,23,0.4)]",
        className,
      )}
      aria-label="Post a gig preview"
    >
      <header className="flex items-baseline justify-between gap-3">
        <h4 className="text-[13.5px] font-semibold tracking-[-0.01em]">
          Post a gig
        </h4>
        <span className="text-[11.5px] text-subtle">Preview</span>
      </header>

      <div className="mt-3 space-y-2.5">
        {fields.map((field) => (
          <div key={field.label}>
            <p className="text-[11px] text-subtle">{field.label}</p>
            <p className="mt-1 rounded-md border border-line bg-paper px-3 py-2 text-[12.5px]">
              {field.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-3.5 flex items-center gap-2">
        <span className="rounded-full bg-lime px-3.5 py-2 text-[12px] leading-none font-medium text-white">
          Publish gig
        </span>
        <span className="text-[11.5px] text-subtle">
          Requirements visible to every applicant
        </span>
      </div>
    </div>
  );
}
