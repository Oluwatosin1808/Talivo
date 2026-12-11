import { CheckIcon } from "@/components/icons";
import { ConvexClientProvider } from "@/components/convex-provider";
import { Reveal } from "@/components/reveal";
import { WaitlistForm } from "@/components/waitlist-form";

const reasons = [
  "Early access before the public launch",
  "A say in what gets built first",
  "One email when it opens — nothing else",
];

/** Early-access signup. */
export function Waitlist() {
  return (
    <section className="relative bg-lime py-20 text-white md:py-28">
      <div className="shell relative">
        {/* Anchor targets for CTAs across the page */}
        <span id="waitlist" className="block h-0" aria-hidden="true" />
        <span id="join-work" className="block h-0" aria-hidden="true" />
        <span id="join-hire" className="block h-0" aria-hidden="true" />

        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          <Reveal className="lg:col-span-5">
            <h2 className="display-2">Your next opportunity starts here.</h2>
            <p className="lede mt-5 max-w-[28rem] text-white/85">
              Be among the first to experience a simpler way to find gigs and get
              work done.
            </p>

            <ul className="mt-8 space-y-3" role="list">
              {reasons.map((reason) => (
                <li
                  key={reason}
                  className="flex items-start gap-3 text-[15px] leading-snug"
                >
                  <span
                    aria-hidden="true"
                    className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-ink text-lavender-soft"
                  >
                    <CheckIcon className="size-3" strokeWidth={2.5} />
                  </span>
                  {reason}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal
            className="lg:col-span-6 lg:col-start-7"
            style={{ "--reveal-delay": "120ms" } as React.CSSProperties}
          >
            <ConvexClientProvider>
              <WaitlistForm />
            </ConvexClientProvider>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
