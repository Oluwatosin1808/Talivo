import { trustPrinciples } from "@/lib/content";
import { CheckIcon } from "@/components/icons";
import { Reveal } from "@/components/reveal";

const gigDetails = [
  { label: "Gig", value: "Event Photographer" },
  { label: "Where", value: "Lagos · two venues" },
  { label: "When", value: "Sat 14 Dec · 10am" },
  { label: "Agreed price", value: "₦45,000" },
];

const statusRows = [
  { label: "Application received", state: "done" },
  { label: "Worker selected", state: "done" },
  { label: "Job in progress", state: "current" },
  { label: "Work submitted", state: "upcoming" },
];

export function Trust() {
  return (
    <section
      id="why"
      className="dark-zone relative bg-ink py-20 text-paper md:py-28"
    >
      <div className="shell">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          <Reveal className="lg:col-span-7">
            <h2 className="display-2 text-paper">
              Good work needs trust on both sides.
            </h2>
          </Reveal>
          <Reveal
            className="lg:col-span-5 lg:pt-3"
            style={{ "--reveal-delay": "100ms" } as React.CSSProperties}
          >
            <p className="lede text-paper/70">
              Talivo is being built to make short-term work more transparent,
              structured, and dependable for everyone involved.
            </p>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-12 lg:gap-10">
          {/* ---------------------------------------- Intended principles */}
          <Reveal
            className="lg:col-span-6"
            style={{ "--reveal-delay": "60ms" } as React.CSSProperties}
          >
            <ul className="border-t border-line-dark">
              {trustPrinciples.map((principle, index) => (
                <li
                  key={principle.title}
                  className="group flex gap-5 border-b border-line-dark py-5 transition-colors hover:bg-ink-raise"
                >
                  <span className="tnum w-6 shrink-0 pt-1 font-display text-[13px] text-paper/45">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-[16.5px] leading-snug font-medium tracking-[-0.01em] text-paper">
                      {principle.title}
                    </h3>
                    <p className="mt-1.5 max-w-[30rem] text-[14px] leading-relaxed text-paper/60">
                      {principle.body}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>

          {/* ---------------------------------------- Product preview, dark */}
          <Reveal
            className="lg:col-span-5 lg:col-start-8"
            style={{ "--reveal-delay": "160ms" } as React.CSSProperties}
          >
            <div className="rounded-xl border border-line-dark bg-ink-raise p-5">
              <div className="flex items-baseline justify-between gap-3 border-b border-line-dark pb-3.5">
                <h3 className="text-[13.5px] font-semibold text-paper">
                  Gig details
                </h3>
                <span className="text-[11.5px] text-paper/45">Preview</span>
              </div>

              <dl className="grid grid-cols-2 gap-x-5 gap-y-3.5 pt-4">
                {gigDetails.map((detail) => (
                  <div key={detail.label}>
                    <dt className="text-[11px] text-paper/45">{detail.label}</dt>
                    <dd className="tnum mt-1 text-[13.5px] text-paper">
                      {detail.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <ol className="mt-5 space-y-2.5 border-t border-line-dark pt-4">
                {statusRows.map((row) => (
                  <li key={row.label} className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className={
                        row.state === "upcoming"
                          ? "grid size-[18px] shrink-0 place-items-center rounded-full border border-line-dark"
                          : "grid size-[18px] shrink-0 place-items-center rounded-full bg-lime text-white"
                      }
                    >
                      {row.state === "done" ? (
                        <CheckIcon className="size-3" strokeWidth={2.5} />
                      ) : row.state === "current" ? (
                        <span className="size-1.5 rounded-full bg-ink" />
                      ) : null}
                    </span>
                    <span
                      className={
                        row.state === "upcoming"
                          ? "text-[13px] text-paper/40"
                          : "text-[13px] text-paper/85"
                      }
                    >
                      {row.label}
                    </span>
                  </li>
                ))}
              </ol>

              <p className="mt-5 border-t border-line-dark pt-4 text-[12.5px] leading-relaxed text-paper/55">
                Status and payment steps shown here describe how Talivo is
                intended to work at launch.
              </p>
            </div>
          </Reveal>
        </div>

        {/* ---------------------------------------- Honest early-stage note */}
        <Reveal className="mt-14 rounded-xl border border-line-dark bg-ink-raise p-5 md:p-6">
          <p className="max-w-[54rem] text-[14.5px] leading-relaxed text-paper/70">
            <span className="font-medium text-lavender-soft">Where things stand:</span>{" "}
            Talivo is an early-stage product and is not live yet. The
            principles above describe what is being built — structured payments,
            reviews and a route for handling disagreements are planned
            capabilities, not services available today.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
