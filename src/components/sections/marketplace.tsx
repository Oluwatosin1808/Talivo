import { gigs } from "@/lib/content";
import { ArrowRightIcon } from "@/components/icons";
import { ClientRequestCard } from "@/components/product/client-request-card";
import { GigFeedPreview } from "@/components/product/gig-feed";
import { Reveal } from "@/components/reveal";
import { Action } from "@/components/ui/action";

/** The two sides of the marketplace. */
export function Marketplace() {
  return (
    <section
      id="marketplace"
      className="relative border-t border-line bg-paper py-20 md:py-28"
    >
      <div className="shell">
        <Reveal className="max-w-[46rem]">
          <h2 className="display-2">
            Good work starts with the right connection.
          </h2>
          <p className="lede mt-5 max-w-[34rem] text-muted">
            Talivo is built for both sides of every gig — the people doing the
            work, and the people who need it done.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-5 lg:grid-cols-2 lg:gap-6">
          {/* ------------------------------------------------ For workers */}
          <Reveal
            className="min-w-0 flex flex-col rounded-xl border border-line bg-surface p-6 md:p-8"
            style={{ "--reveal-delay": "60ms" } as React.CSSProperties}
          >
            <h3 className="display-4">For people looking for work</h3>
            <p className="mt-3 max-w-[28rem] text-[15.5px] leading-relaxed text-muted">
              Find flexible opportunities, discover jobs that match your skills,
              and build a reputation through completed work.
            </p>

            <div className="mt-6">
              <Action href="#gigs" variant="outline">
                Explore Gigs
                <ArrowRightIcon className="size-4" />
              </Action>
            </div>

            <div className="mt-8 rounded-lg border border-line bg-paper p-4">
              <GigFeedPreview
                gigs={gigs.slice(0, 2)}
                title="Available near you"
                stagger={false}
              />
            </div>
          </Reveal>

          {/* ------------------------------------------------ For hirers */}
          <Reveal
            className="dark-zone min-w-0 flex flex-col rounded-xl bg-ink p-6 text-paper md:p-8"
            style={{ "--reveal-delay": "160ms" } as React.CSSProperties}
          >
            <h3 className="display-4 text-paper">
              For people who need work done
            </h3>
            <p className="mt-3 max-w-[28rem] text-[15.5px] leading-relaxed text-paper/70">
              Find capable people for your next task, project, or event without a
              lengthy hiring process.
            </p>

            <div className="mt-6">
              <Action href="#join-hire">Post a Gig</Action>
            </div>

            <div className="mt-8">
              <ClientRequestCard />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
