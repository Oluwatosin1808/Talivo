import { gigs, workers } from "@/lib/content";
import { ArrowRightIcon } from "@/components/icons";
import { AppFrame } from "@/components/product/app-frame";
import { GigFeedPreview } from "@/components/product/gig-feed";
import { PaymentStatus } from "@/components/product/status-cards";
import { WorkerProfileCard } from "@/components/product/worker-profile-card";
import { Action } from "@/components/ui/action";

export function Hero() {
  return (
    <section id="top" className="relative pt-10 pb-16 md:pt-14 lg:pt-20 lg:pb-28">
      <div className="shell">
        {/* ------------------------------------------------------ Headline */}
        <div className="mx-auto max-w-[46rem] text-center">
          <h1
            className="display-1 hero-enter"
            style={{ "--enter-delay": "40ms" } as React.CSSProperties}
          >
            <span className="block">Find work.</span>
            <span className="block">Get hired.</span>
            <span className="block">
              <span className="relative inline-block">
                <span
                  aria-hidden="true"
                  className="absolute inset-x-[-0.06em] bottom-[0.1em] h-[0.3em] bg-lavender-soft"
                />
                <span className="relative">Get paid.</span>
              </span>
            </span>
          </h1>

          <p
            className="lede mx-auto mt-6 max-w-[36rem] text-ink/75 hero-enter"
            style={{ "--enter-delay": "180ms" } as React.CSSProperties}
          >
            Talivo connects you with short-term jobs and the people who need
            your skills. Find opportunities, get work done, and earn without
            the long hiring process.
          </p>

          <div
            className="mt-8 flex flex-wrap justify-center gap-3 hero-enter"
            style={{ "--enter-delay": "300ms" } as React.CSSProperties}
          >
            <Action href="#join-work" size="lg">
              Find a Gig
              <ArrowRightIcon className="size-4" />
            </Action>
            <Action href="#join-hire" variant="outline" size="lg">
              Post a Gig
            </Action>
          </div>

          <p
            className="mx-auto mt-6 max-w-[34rem] text-[14.5px] leading-relaxed text-subtle hero-enter"
            style={{ "--enter-delay": "420ms" } as React.CSSProperties}
          >
            Whether you’re looking for your next opportunity or need someone to
            get a job done, there’s a place for you here.
          </p>
        </div>

        {/* --------------------------------------------- Product composition */}
        <figure className="relative mx-auto mt-12 w-full max-w-[1144px] lg:mt-16">
          <div className="relative">
            <div className="mx-auto w-full max-w-[760px] min-w-0">
              <AppFrame>
                {/* Compact feed on phones, full feed from tablets up */}
                <div className="sm:hidden">
                  <GigFeedPreview
                    gigs={gigs.slice(0, 2)}
                    title="Gigs for you"
                    stagger={false}
                  />
                </div>
                <div className="hidden sm:block">
                  <GigFeedPreview gigs={gigs.slice(0, 4)} title="Gigs for you" />
                </div>
              </AppFrame>
            </div>

            {/* Under the frame on small screens; floating at its edges from
                extra-large screens up. */}
            <div className="mx-auto mt-4 grid max-w-[760px] gap-4 sm:grid-cols-2 xl:contents">
              <div className="xl:absolute xl:-bottom-6 xl:left-0 xl:z-20 xl:w-[246px]">
                <WorkerProfileCard worker={workers[0]} />
              </div>
              <div className="xl:absolute xl:-top-6 xl:right-0 xl:z-20 xl:w-[252px]">
                <PaymentStatus />
              </div>
            </div>
          </div>

          <figcaption className="mx-auto mt-5 max-w-[40rem] text-center text-[12px] text-subtle xl:mt-12">
            Product preview — listings, profiles and ratings shown are sample
            data for illustration.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
