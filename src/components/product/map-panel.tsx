import { cn } from "@/lib/cn";
import { PinIcon } from "@/components/icons";

/** A small locality preview — where gigs are happening. */
export function MapPanel({ className }: { className?: string }) {
  return (
    <section
      className={cn(
        "rounded-xl border border-line bg-card p-3",
        "shadow-[0_1px_2px_rgba(23,25,23,0.05),0_18px_44px_-26px_rgba(23,25,23,0.4)]",
        className,
      )}
      aria-label="Location preview"
    >
      <header className="flex items-baseline justify-between gap-2">
        <h4 className="text-[12.5px] font-semibold tracking-[-0.01em]">
          Gigs near you
        </h4>
        <span className="text-[11px] text-subtle">Lagos</span>
      </header>

      <div className="relative mt-2 h-[92px] overflow-hidden rounded-md bg-surface">
        <svg
          viewBox="0 0 260 100"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
          preserveAspectRatio="xMidYMid slice"
        >
          <g stroke="var(--gg-line)" strokeWidth="6" strokeLinecap="round">
            <path d="M-10 34h280" />
            <path d="M-10 74h280" />
            <path d="M58 -10v120" />
            <path d="M164 -10v120" />
          </g>
          <g stroke="var(--gg-card)" strokeWidth="2" strokeLinecap="round">
            <path d="M-10 34h280" />
            <path d="M-10 74h280" />
            <path d="M58 -10v120" />
            <path d="M164 -10v120" />
          </g>
          <g stroke="var(--gg-line)" strokeWidth="3" strokeLinecap="round" opacity="0.7">
            <path d="M110 -10v44" />
            <path d="M110 34h54" />
            <path d="M20 74v36" />
            <path d="M210 34v66" />
            <path d="M-10 54h68" />
          </g>
          <rect x="168" y="38" width="34" height="30" fill="var(--gg-lime)" opacity="0.45" rx="2" />
          <rect x="66" y="78" width="36" height="18" fill="var(--gg-line)" rx="2" />
        </svg>

        <span className="absolute top-[38%] left-[42%] flex -translate-x-1/2 -translate-y-full items-center gap-1 rounded-full bg-ink px-2 py-1 text-[10.5px] leading-none text-paper shadow-[0_6px_16px_-8px_rgba(23,25,23,0.9)]">
          <PinIcon className="size-3 text-lime" />
          Ikeja
        </span>
        <span className="absolute right-[22%] bottom-[24%] size-2.5 rounded-full bg-lime ring-2 ring-card" />
        <span className="absolute top-[22%] right-[16%] size-2.5 rounded-full bg-ink ring-2 ring-card" />
      </div>
    </section>
  );
}
