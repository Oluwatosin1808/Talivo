import { cn } from "@/lib/cn";
import { gigs, hirerAudience, workerAudience } from "@/lib/content";
import { ArrowRightIcon } from "@/components/icons";
import { PostGigFormPreview } from "@/components/product/client-request-card";
import { GigFeedPreview } from "@/components/product/gig-feed";
import { Reveal } from "@/components/reveal";
import { Action } from "@/components/ui/action";

function ChipList({ items, dark }: { items: string[]; dark?: boolean }) {
  return (
    <ul className="mt-6 flex flex-wrap gap-2" role="list">
      {items.map((item) => (
        <li
          key={item}
          className={cn(
            "rounded-full border px-3 py-1.5 text-[13px]",
            dark
              ? "border-paper/25 text-paper/75"
              : "border-line bg-surface text-subtle",
          )}
        >
          {item}
        </li>
      ))}
    </ul>
  );
}

/** Who Talivo is for — both audiences. */
export function Audiences() {
  return (
    <section
      id="businesses"
      className="relative border-t border-line bg-surface py-20 md:py-28"
    >
      <div className="shell">
        <Reveal className="max-w-[52rem]">
          <h2 className="display-2">
            Whether you’re offering a skill or looking for one, you’re
            in the right place.
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-5 lg:grid-cols-2 lg:gap-6">
          {/* ------------------------------------------------ For workers */}
          <Reveal
            className="min-w-0 flex flex-col rounded-xl border border-line bg-paper p-6 md:p-8"
            style={{ "--reveal-delay": "60ms" } as React.CSSProperties}
          >
            <h3 className="display-4">For workers</h3>
            <p className="mt-3.5 max-w-[30rem] text-[15.5px] leading-relaxed text-muted">
              Students, freelancers, creatives, skilled professionals, event
              workers, and anyone looking for flexible short-term opportunities.
            </p>

            <ChipList items={workerAudience} />

            <div className="mt-8">
              <Action href="#join-work" variant="outline">
                Explore Gigs
                <ArrowRightIcon className="size-4" />
              </Action>
            </div>

            <div className="mt-8 rounded-lg border border-line bg-surface p-4">
              <GigFeedPreview
                gigs={gigs.slice(0, 2)}
                title="This week near you"
                stagger={false}
              />
            </div>
          </Reveal>

          {/* -------------------------------------------- For hirers */}
          <Reveal
            className="dark-zone min-w-0 flex flex-col rounded-xl bg-ink p-6 text-paper md:p-8"
            style={{ "--reveal-delay": "160ms" } as React.CSSProperties}
          >
            <h3 className="display-4 text-paper">For businesses and hirers</h3>
            <p className="mt-3.5 max-w-[30rem] text-[15.5px] leading-relaxed text-paper/70">
              Small businesses, event planners, founders, individuals, and teams
              that need reliable people to get tasks done.
            </p>

            <ChipList items={hirerAudience} dark />

            <div className="mt-8">
              <Action href="#join-hire">Post a Gig</Action>
            </div>

            <div className="mt-8">
              <PostGigFormPreview />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
