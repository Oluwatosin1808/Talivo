import { gigs } from "@/lib/content";
import { ArrowRightIcon } from "@/components/icons";
import { GigCard } from "@/components/product/gig-card";
import { Reveal } from "@/components/reveal";

/* The scattered way work is found today — kept deliberately restrained. */

const fragments = [
  {
    id: "whatsapp",
    rotate: "-rotate-1",
    delay: "0ms",
    body: (
      <div className="rounded-xl border border-line bg-card p-4 shadow-[0_12px_32px_-24px_rgba(23,25,23,0.5)]">
        <p className="flex items-center gap-2 text-[11.5px] text-subtle">
          <span
            aria-hidden="true"
            className="grid size-5 place-items-center rounded-full bg-surface text-[9px] font-semibold"
          >
            FW
          </span>
          Family &amp; Work Group · today
        </p>
        <p className="mt-3 rounded-lg rounded-tl-none bg-surface px-3.5 py-2.5 text-[13px] leading-relaxed">
          Oga, we need a photographer for Saturday. How much you go charge?
          <span className="mt-1 block text-[11px] text-subtle">07:42</span>
        </p>
        <p className="mt-2 ml-8 rounded-lg bg-ink px-3.5 py-2.5 text-[13px] leading-relaxed text-paper">
          Send me the details first abeg
          <span className="mt-1 block text-[11px] text-paper/60">07:55</span>
        </p>
      </div>
    ),
  },
  {
    id: "social",
    rotate: "rotate-1",
    delay: "90ms",
    body: (
      <div className="rounded-xl border border-line bg-card p-4 shadow-[0_12px_32px_-24px_rgba(23,25,23,0.5)]">
        <p className="flex items-center gap-2 text-[11.5px] text-subtle">
          <span
            aria-hidden="true"
            className="grid size-5 place-items-center rounded-full bg-ink text-[9px] font-semibold text-lavender-soft"
          >
            DL
          </span>
          Design Lagos Community
        </p>
        <p className="mt-3 text-[13px] leading-relaxed">
          Anyone know a reliable graphic designer? Need someone for a one-off job
          this weekend, budget is small but the brief is clear.
        </p>
        <p className="mt-3 flex gap-3 border-t border-line pt-2.5 text-[11.5px] text-subtle">
          <span>Like</span>
          <span>Comment</span>
          <span>Share</span>
        </p>
      </div>
    ),
  },
  {
    id: "note",
    rotate: "-rotate-[0.6deg]",
    delay: "180ms",
    body: (
      <div className="rounded-xl border border-ink/12 bg-paper p-4 shadow-[0_12px_32px_-24px_rgba(23,25,23,0.5)]">
        <p className="text-[11.5px] text-subtle">Request · forwarded twice</p>
        <p className="mt-2.5 font-display text-[17px] leading-snug tracking-[-0.01em]">
          Need someone to do the flyers and also help at the event — can start
          tomorrow?
        </p>
        <p className="mt-3 text-[11.5px] text-subtle">No budget. No date. No brief.</p>
      </div>
    ),
  },
  {
    id: "payment",
    rotate: "rotate-[0.7deg]",
    delay: "270ms",
    body: (
      <div className="rounded-xl border border-line bg-card p-4 shadow-[0_12px_32px_-24px_rgba(23,25,23,0.5)]">
        <p className="text-[11.5px] text-subtle">Direct message · unread</p>
        <p className="mt-3 rounded-lg bg-surface px-3.5 py-2.5 text-[13px] leading-relaxed">
          So how much again? And you want full payment before you start?
        </p>
        <p className="mt-2 ml-6 rounded-lg bg-ink px-3.5 py-2.5 text-[13px] leading-relaxed text-paper">
          I already sent half last week, she never started.
        </p>
        <p className="mt-3 border-t border-line pt-2.5 text-[11.5px] text-subtle">
          4 messages waiting for a reply
        </p>
      </div>
    ),
  },
];

export function Problem() {
  return (
    <section className="relative border-t border-line bg-surface py-20 md:py-28">
      <div className="shell">
        <Reveal className="max-w-[46rem]">
          <h2 className="display-2">
            Finding work shouldn’t feel like another job.
          </h2>
          <p className="lede mt-5 max-w-[36rem] text-muted">
            Opportunities are scattered across WhatsApp groups, social media,
            referrals, and random conversations. Finding legitimate work is
            difficult, and hiring someone you can trust isn’t always easy.
          </p>
        </Reveal>

        <ul
          className="mt-12 grid gap-5 sm:grid-cols-2 xl:grid-cols-4"
          role="list"
        >
          {fragments.map((fragment) => (
            <Reveal
              as="li"
              key={fragment.id}
              className={fragment.rotate}
              style={{ "--reveal-delay": fragment.delay } as React.CSSProperties}
            >
              {fragment.body}
            </Reveal>
          ))}
        </ul>

        {/* ------------------------------------------- The transition */}
        <Reveal className="mt-14 flex flex-col items-center gap-5">
          <span
            aria-hidden="true"
            className="grid size-11 rotate-90 place-items-center rounded-full border border-line bg-lime text-white"
          >
            <ArrowRightIcon className="size-5" />
          </span>

          <p className="max-w-[34rem] text-center text-[16px] leading-relaxed text-muted">
            Talivo brings every one of these conversations into a single,
            organised place — with the details written down.
          </p>

          <div className="w-full max-w-[24rem]">
            <div className="rounded-t-xl border border-b-0 border-line bg-ink px-4 py-2.5 text-[11.5px] text-paper/70">
              Talivo · one gig, fully described
            </div>
            <GigCard gig={gigs[0]} className="rounded-t-none shadow-[0_18px_44px_-30px_rgba(23,25,23,0.6)]" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
