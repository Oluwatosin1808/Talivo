import { cn } from "@/lib/cn";
import { ArrowRightIcon } from "@/components/icons";

const messages = [
  {
    from: "client",
    name: "Chinelo O.",
    time: "09:12",
    body: "Hi Daniel — the launch starts at 10am on Saturday. Two venues: Ikeja, then Victoria Island.",
  },
  {
    from: "worker",
    name: "Daniel A.",
    time: "09:20",
    body: "Noted. I’ll cover setup through to the keynote and send edited selects within 48 hours.",
  },
  {
    from: "client",
    name: "Chinelo O.",
    time: "09:24",
    body: "Perfect. Brief attached — call time and shot list are inside.",
    attachment: "event-brief.pdf · 240 KB",
  },
];

/** In-platform conversation about a gig. */
export function ChatThread({ className }: { className?: string }) {
  return (
    <section
      className={cn(
        "overflow-hidden rounded-xl border border-line bg-card",
        "shadow-[0_1px_2px_rgba(23,25,23,0.05),0_18px_44px_-26px_rgba(23,25,23,0.4)]",
        className,
      )}
      aria-label="Message preview"
    >
      <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
        <div className="min-w-0">
          <h4 className="truncate text-[13.5px] font-semibold tracking-[-0.01em]">
            Event Photographer
          </h4>
          <p className="truncate text-[11.5px] text-subtle">
            Conversation with Chinelo O.
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-surface px-2 py-1 text-[11px] text-subtle">
          Ikeja · Sat 14 Dec
        </span>
      </header>

      <div className="space-y-3 px-4 py-4">
        <p className="mx-auto w-fit rounded-full bg-surface px-3 py-1 text-[11px] text-subtle">
          Gig agreed · ₦45,000 · one-day gig
        </p>

        {messages.map((message) => (
          <div
            key={message.time}
            className={cn(
              "flex",
              message.from === "worker" ? "justify-end" : "justify-start",
            )}
          >
            <div
              className={cn(
                "max-w-[85%] rounded-xl px-3.5 py-2.5",
                message.from === "worker"
                  ? "bg-ink text-paper"
                  : "bg-surface text-ink",
              )}
            >
              <p className="mb-1 flex items-baseline justify-between gap-4 text-[11px] opacity-70">
                <span>{message.name}</span>
                <span className="tnum">{message.time}</span>
              </p>
              <p className="text-[12.5px] leading-[1.55]">{message.body}</p>
              {message.attachment ? (
                <span
                  className={cn(
                    "mt-2 flex w-fit items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] opacity-80",
                    message.from === "worker"
                      ? "border-paper/30"
                      : "border-ink/15",
                  )}
                >
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
                  {message.attachment}
                </span>
              ) : null}
            </div>
          </div>
        ))}
      </div>

      <footer className="flex items-center gap-2 border-t border-line px-4 py-3">
        <span className="flex-1 text-[12.5px] text-subtle">Write a message…</span>
        <span
          aria-hidden="true"
          className="grid size-8 place-items-center rounded-full bg-lime text-white"
        >
          <ArrowRightIcon className="size-4" />
        </span>
      </footer>
    </section>
  );
}
