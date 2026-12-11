import { ArrowRightIcon } from "@/components/icons";
import { Reveal } from "@/components/reveal";
import { Action } from "@/components/ui/action";

export function FinalCta() {
  return (
    <section className="dark-zone relative overflow-hidden bg-ink pt-20 pb-16 text-paper md:pt-28 md:pb-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-6 -bottom-24 hidden select-none font-display text-[22rem] leading-none font-medium tracking-[-0.05em] text-paper/[0.045] lg:block xl:text-[26rem]"
      >
        T
      </div>

      <div className="shell relative">
        <Reveal className="max-w-[48rem]">
          <h2 className="display-1 text-paper">
            Your next opportunity is closer than you think.
          </h2>

          <p className="lede mt-6 max-w-[34rem] text-paper/70">
            Find your next gig, connect with the right people, and make more
            things happen with Talivo.
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <Action href="#join-work" size="lg">
              Find a Gig
              <ArrowRightIcon className="size-4" />
            </Action>
            <Action href="#join-hire" variant="outline-light" size="lg">
              Post a Gig
            </Action>
          </div>

          <p className="mt-8 font-display text-[17px] tracking-[-0.01em] text-paper/50">
            Get work. Get hired. Get paid.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
