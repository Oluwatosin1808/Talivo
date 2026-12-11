import { cn } from "@/lib/cn";
import { clientSteps, workerSteps } from "@/lib/content";
import { Reveal } from "@/components/reveal";

function Flow({
  label,
  steps,
  tone,
}: {
  label: string;
  steps: { title: string; body: string }[];
  tone: "light" | "dark";
}) {
  const dark = tone === "dark";

  return (
    <Reveal
      className={cn(
        "relative overflow-hidden rounded-xl p-6 md:p-8",
        dark ? "dark-zone bg-ink text-paper" : "border border-line bg-surface",
      )}
    >
      <div className="flex items-baseline justify-between gap-4">
        <h3 className={cn("display-4", dark && "text-paper")}>{label}</h3>
        <span
          className={cn(
            "text-[12.5px]",
            dark ? "text-paper/55" : "text-subtle",
          )}
        >
          Five steps
        </span>
      </div>

      <ol className="relative mt-8 grid gap-7 md:grid-cols-5 md:gap-5">
        {/* Connector — horizontal on desktop, handled by hairlines on mobile */}
        <span
          aria-hidden="true"
          className={cn(
            "absolute top-3.5 -left-1 right-3 hidden h-px md:block",
            dark ? "bg-line-dark" : "bg-line",
          )}
        />

        {steps.map((step, index) => (
          <li key={step.title} className="relative">
            <span
              aria-hidden="true"
              className={cn(
                "relative grid size-7 place-items-center rounded-full font-display text-[13px] leading-none font-medium",
                dark
                  ? "bg-lime text-white"
                  : index === 0
                    ? "bg-ink text-lavender-soft"
                    : "border border-line bg-surface text-ink",
              )}
            >
              {index + 1}
            </span>

            <h4
              className={cn(
                "mt-4 text-[15px] leading-snug font-semibold tracking-[-0.01em]",
                dark && "text-paper",
              )}
            >
              {step.title}
            </h4>
            <p
              className={cn(
                "mt-1.5 text-[13.5px] leading-relaxed",
                dark ? "text-paper/65" : "text-muted",
              )}
            >
              {step.body}
            </p>
          </li>
        ))}
      </ol>
    </Reveal>
  );
}

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="relative border-t border-line bg-paper py-20 md:py-28"
    >
      <div className="shell">
        <Reveal className="max-w-[46rem]">
          <h2 className="display-2">From opportunity to completed work.</h2>
          <p className="lede mt-5 max-w-[34rem] text-muted">
            Two short paths through the same product — one for people doing the
            work, one for people who need it done.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-5">
          <Flow label="For workers" steps={workerSteps} tone="light" />
          <Flow label="For clients" steps={clientSteps} tone="dark" />
        </div>
      </div>
    </section>
  );
}
