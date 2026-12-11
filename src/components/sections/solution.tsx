import { cn } from "@/lib/cn";
import { gigs, workers } from "@/lib/content";
import { ChatIcon, CompassIcon, LayersIcon, StarIcon, UserIcon } from "@/components/icons";
import { ChatThread } from "@/components/product/chat-thread";
import { GigFeedPreview } from "@/components/product/gig-feed";
import { MapPanel } from "@/components/product/map-panel";
import { ReputationCard } from "@/components/product/reputation-card";
import { Reveal } from "@/components/reveal";
import { ApplicationStatus, PaymentStatus } from "@/components/product/status-cards";
import { WorkerProfileCard } from "@/components/product/worker-profile-card";

function FeatureText({
  title,
  body,
  icon: Icon,
  className,
  children,
}: {
  title: string;
  body: string;
  icon: React.ComponentType<{ className?: string }>;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <Reveal className={className}>
      <span
        aria-hidden="true"
        className="grid size-9 place-items-center rounded-md border border-line bg-surface text-ink"
      >
        <Icon className="size-[18px]" />
      </span>
      <h3 className="display-3 mt-4">{title}</h3>
      <p className="mt-3.5 max-w-[30rem] text-[16px] leading-relaxed text-muted">
        {body}
      </p>
      {children ? <div className="mt-6">{children}</div> : null}
    </Reveal>
  );
}

const portfolio = [
  { label: "Launch coverage", icon: "camera" as const, tone: "bg-lime text-white" },
  { label: "Brand set", icon: "pen" as const, tone: "bg-card" },
  { label: "Social kit", icon: "megaphone" as const, tone: "bg-ink text-paper" },
];

export function Solution() {
  return (
    <section
      id="gigs"
      className="relative border-t border-line bg-paper py-20 md:py-28"
    >
      <div className="shell">
        <Reveal className="max-w-[46rem]">
          <h2 className="display-2">
            Everything you need to get work done, in one place.
          </h2>
          <p className="lede mt-5 max-w-[34rem] text-muted">
            From the first search to the final review, the whole gig lives in one
            place — with the details written down and visible to both sides.
          </p>
        </Reveal>

        {/* ---------------------------------------- 01 · Discover opportunities */}
        <div className="mt-14 grid gap-8 lg:grid-cols-12 lg:gap-10">
          <FeatureText
            className="lg:col-span-4 lg:pt-6"
            icon={CompassIcon}
            title="Discover opportunities"
            body="Browse available gigs and find work that matches your skills, location, and availability."
          >
            <p className="text-[14.5px] leading-relaxed text-subtle">
              Filter by city, category and timing, then save the ones worth
              coming back to.
            </p>
          </FeatureText>

          <Reveal
            className="min-w-0 lg:col-span-7 lg:col-start-6"
            style={{ "--reveal-delay": "120ms" } as React.CSSProperties}
          >
            <div className="rounded-xl border border-line bg-card p-4 shadow-[0_1px_2px_rgba(23,25,23,0.05),0_30px_60px_-45px_rgba(23,25,23,0.5)]">
              <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_190px]">
                <GigFeedPreview
                  gigs={gigs.slice(0, 3)}
                  title="Discover gigs"
                  stagger={false}
                />
                <div className="hidden flex-col gap-3 md:flex">
                  <MapPanel />
                  <div className="rounded-lg border border-line bg-surface p-3">
                    <p className="text-[11.5px] text-subtle">Saved filters</p>
                    <ul className="mt-2 flex flex-wrap gap-1.5" role="list">
                      {["Lagos", "One-day", "₦25k+"].map((chip) => (
                        <li
                          key={chip}
                          className="rounded-full bg-card px-2 py-1 text-[11px] text-subtle"
                        >
                          {chip}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>

        {/* ------------------------------------------- 02 · Find the right people */}
        <div className="mt-16 grid gap-8 lg:grid-cols-12 lg:gap-10">
          <Reveal
            className="order-2 min-w-0 lg:order-1 lg:col-span-7"
            style={{ "--reveal-delay": "120ms" } as React.CSSProperties}
          >
            <div className="rounded-xl border border-line bg-surface p-4 shadow-[0_1px_2px_rgba(23,25,23,0.05),0_30px_60px_-45px_rgba(23,25,23,0.5)]">
              <div className="flex items-baseline justify-between gap-3 px-1">
                <h4 className="text-[13.5px] font-semibold tracking-[-0.01em]">
                  People near you
                </h4>
                <span className="text-[11.5px] text-subtle">Sample profiles</span>
              </div>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <WorkerProfileCard worker={workers[0]} />
                <WorkerProfileCard worker={workers[1]} />
              </div>

              <ul className="mt-3 grid grid-cols-3 gap-3" role="list">
                {portfolio.map((item) => (
                  <li key={item.label}>
                    <div
                      className={cn(
                        "flex aspect-[4/3] items-end rounded-lg border border-line p-2.5",
                        item.tone,
                      )}
                    >
                      <span className="text-[11px] leading-tight font-medium">
                        {item.label}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
              <p className="mt-3 px-1 text-[11.5px] text-subtle">
                Portfolios, skills and ratings sit beside every application.
              </p>
            </div>
          </Reveal>

          <FeatureText
            className="order-1 lg:order-2 lg:col-span-4 lg:col-start-9 lg:pt-6"
            icon={UserIcon}
            title="Find the right people"
            body="Explore worker profiles, skills, portfolios, and ratings before making a decision."
          >
            <p className="text-[14.5px] leading-relaxed text-subtle">
              See what someone has done before you agree to work together.
            </p>
          </FeatureText>
        </div>

        {/* ------------------------------- 03 & 04 · Communication + confidence */}
        <div className="mt-16 grid gap-8 md:grid-cols-2 md:gap-6 lg:gap-10">
          <div className="flex flex-col">
            <FeatureText
              icon={ChatIcon}
              title="Keep communication simple"
              body="Discuss job requirements and stay connected through the platform."
            />
            <Reveal
              className="mt-7 min-w-0"
              style={{ "--reveal-delay": "120ms" } as React.CSSProperties}
            >
              <ChatThread />
            </Reveal>
          </div>

          <div className="flex flex-col">
            <FeatureText
              icon={LayersIcon}
              title="Work with more confidence"
              body="Build trust through clear job details, transparent processes, and a structured approach to payments."
            />
            <Reveal
              className="mt-7 min-w-0 space-y-3"
              style={{ "--reveal-delay": "180ms" } as React.CSSProperties}
            >
              <ApplicationStatus />
              <PaymentStatus gigTitle="Event Crew Member · Ikeja" price="₦40,000" />
            </Reveal>
          </div>
        </div>

        {/* --------------------------------------- 05 · Build your reputation */}
        <Reveal
          className="mt-16 rounded-xl border border-line bg-surface p-6 md:p-9"
          style={{ "--reveal-delay": "60ms" } as React.CSSProperties}
        >
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-5">
              <span
                aria-hidden="true"
                className="grid size-9 place-items-center rounded-md border border-line bg-card text-ink"
              >
                <StarIcon className="size-[18px]" />
              </span>
              <h3 className="display-3 mt-4">Build your reputation</h3>
              <p className="mt-3.5 text-[16px] leading-relaxed text-muted">
                Complete gigs, collect reviews, and give future clients more
                reasons to trust your work.
              </p>
              <p className="mt-4 max-w-[26rem] text-[14.5px] leading-relaxed text-subtle">
                Every completed job adds to a profile that works for you long
                after the gig is finished.
              </p>
            </div>

            <div className="lg:col-span-6 lg:col-start-7">
              <ReputationCard />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
